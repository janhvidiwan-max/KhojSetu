"""
ReturnHome — Careful Face Matching & Error-Rate Evaluation Engine

Design principles:
1. Every match output is strictly an unverified INVESTIGATION_LEAD, never an identification.
2. Degraded probe quality (blur, poor lighting, extreme pose) lowers effective reliability and
   triggers explicit quality warnings.
3. Empirical evaluation measures False Match Rate (FMR), False Non-Match Rate (FNMR),
   False Discovery Rate (FDR), and overall error rate across realistic CCTV conditions.
"""

from __future__ import annotations

import hashlib
import math
import random
from dataclasses import dataclass, asdict
from typing import Dict, List, Optional, Sequence, Tuple

EMBEDDING_DIM = 512
DEFAULT_MIN_CONFIDENCE = 0.65
LEAD_DISCLAIMER = (
    "AI-generated matches are probabilistic investigation leads only — never positive "
    "identifications. Independent human verification is mandatory before any action."
)


def l2_normalize(vector: Sequence[float]) -> List[float]:
    """Return an L2-normalized copy of a vector."""
    norm = math.sqrt(sum(float(x) * float(x) for x in vector))
    if norm <= 1e-12:
        raise ValueError("Zero-norm embedding vector cannot be normalized.")
    return [float(x) / norm for x in vector]


def cosine_similarity(vec_a: Sequence[float], vec_b: Sequence[float]) -> float:
    """Compute cosine similarity between two equal-length vectors, clamped to [-1, 1]."""
    if len(vec_a) != len(vec_b) or len(vec_a) == 0:
        raise ValueError(
            f"Embedding length mismatch: {len(vec_a)} vs {len(vec_b)} (expected {EMBEDDING_DIM})."
        )
    a = l2_normalize(vec_a)
    b = l2_normalize(vec_b)
    dot = sum(x * y for x, y in zip(a, b))
    return max(-1.0, min(1.0, dot))


def deterministic_embedding_from_bytes(payload: bytes, seed_hint: str = "") -> List[float]:
    """Generate a reproducible L2-normalized 512-D embedding from image bytes/metadata."""
    digest = hashlib.sha256(payload + seed_hint.encode("utf-8")).digest()
    seed_int = int.from_bytes(digest[:8], "big")
    rng = random.Random(seed_int)
    raw = [rng.gauss(0.0, 1.0) for _ in range(EMBEDDING_DIM)]
    return l2_normalize(raw)


def assess_face_quality(
    blur_score: float,
    lighting_score: float,
    pose_angle: float,
) -> Dict[str, object]:
    """
    Evaluate face crop quality for matching reliability.

    Returns quality metrics, overall score [0..1], explicit warnings, and whether it passes
    minimum quality gating for automated lead generation.
    """
    blur_clamped = max(0.0, min(100.0, float(blur_score)))
    lighting_clamped = max(0.0, min(100.0, float(lighting_score)))
    pose_abs = abs(float(pose_angle))
    pose_component = max(0.0, 100.0 - pose_abs * 3.0)

    overall = round((blur_clamped + lighting_clamped + pose_component) / 300.0, 3)

    warnings: List[str] = []
    if blur_clamped < 60.0:
        warnings.append(f"Motion/focus blur too high (blur score {blur_clamped:.1f}/100)")
    if lighting_clamped < 55.0:
        warnings.append(f"Poor illumination (lighting score {lighting_clamped:.1f}/100)")
    if pose_abs > 22.0:
        warnings.append(f"Extreme off-angle pose ({pose_abs:.1f}° from frontal)")

    passes_gate = overall >= 0.55 and pose_abs <= 32.0 and blur_clamped >= 40.0
    if not passes_gate:
        warnings.append("Failed minimum quality gate — high false-match risk.")

    return {
        "blur_score": round(blur_clamped, 1),
        "lighting_score": round(lighting_clamped, 1),
        "pose_angle": round(pose_abs, 1),
        "overall_quality": max(0.0, min(1.0, overall)),
        "passes_quality_gate": passes_gate,
        "quality_warnings": warnings,
    }


def classify_confidence_tier(similarity_score: float) -> str:
    """Map calibrated cosine similarity score into a lead triage tier."""
    if similarity_score >= 0.85:
        return "HIGH"
    if similarity_score >= 0.72:
        return "MEDIUM"
    return "LOW"


@dataclass
class ReferenceProfile:
    case_id: str
    missing_person_name: str
    embedding: List[float]
    consent_granted: bool = True
    camera_hint: str = "REF-UPLOAD"


class FaceMatcher:
    """Similarity search engine that strictly emits human-verified investigative leads."""

    def __init__(self, profiles: Optional[List[ReferenceProfile]] = None):
        self._profiles: List[ReferenceProfile] = list(profiles or [])

    def add_profile(self, profile: ReferenceProfile) -> None:
        if not profile.consent_granted:
            raise ValueError(
                f"Cannot index reference embedding for {profile.case_id} without explicit photo consent."
            )
        normalized = l2_normalize(profile.embedding)
        self._profiles.append(
            ReferenceProfile(
                case_id=profile.case_id,
                missing_person_name=profile.missing_person_name,
                embedding=normalized,
                consent_granted=profile.consent_granted,
                camera_hint=profile.camera_hint,
            )
        )

    @property
    def profiles(self) -> List[ReferenceProfile]:
        return list(self._profiles)

    def search(
        self,
        probe_embedding: Sequence[float],
        top_k: int = 5,
        min_confidence: float = DEFAULT_MIN_CONFIDENCE,
        probe_quality: Optional[Dict[str, object]] = None,
    ) -> Dict[str, object]:
        """
        Compare a probe embedding against consented reference profiles.

        Every returned candidate is explicitly labeled as an unconfirmed lead
        (is_identification=False, requires_human_review=True).
        """
        threshold = max(0.50, min(0.98, float(min_confidence)))
        quality_info = probe_quality or assess_face_quality(85.0, 82.0, 6.0)
        warnings = list(quality_info.get("quality_warnings", []))

        if not quality_info.get("passes_quality_gate", True):
            return {
                "results_count": 0,
                "blocked_by_quality_gate": True,
                "quality": quality_info,
                "matches": [],
                "result_type": "INVESTIGATION_LEAD",
                "is_identification": False,
                "requires_human_review": True,
                "disclaimer": LEAD_DISCLAIMER,
            }

        scored: List[Tuple[float, ReferenceProfile]] = []
        for profile in self._profiles:
            if not profile.consent_granted:
                continue
            sim = cosine_similarity(probe_embedding, profile.embedding)
            if sim >= threshold:
                scored.append((sim, profile))

        scored.sort(key=lambda item: item[0], reverse=True)
        top_matches = scored[: max(1, int(top_k))]

        # Slightly penalize certainty messaging when probe image quality is degraded
        overall_q = float(quality_info.get("overall_quality", 0.85))
        results: List[Dict[str, object]] = []
        for idx, (sim, profile) in enumerate(top_matches, start=1):
            tier = classify_confidence_tier(sim)
            # Provide transparent uncertainty context: lower quality or borderline scores carry higher false-lead risk
            estimated_false_lead_risk = round(
                max(0.02, min(0.65, (1.0 - sim) * 1.15 + (1.0 - overall_q) * 0.25)),
                3,
            )
            results.append(
                {
                    "match_id": f"LEAD-{profile.case_id}-{idx}",
                    "case_id": profile.case_id,
                    "missing_person_name": profile.missing_person_name,
                    "similarity_score": round(sim, 4),
                    "confidence_tier": tier,
                    "status": "POTENTIAL_MATCH",
                    "result_type": "INVESTIGATION_LEAD",
                    "is_identification": False,
                    "requires_human_review": True,
                    "verification_state": "PENDING_HUMAN_VERIFICATION",
                    "estimated_false_lead_risk": estimated_false_lead_risk,
                    "quality_warnings": warnings,
                    "advisory": LEAD_DISCLAIMER,
                }
            )

        return {
            "results_count": len(results),
            "blocked_by_quality_gate": False,
            "quality": quality_info,
            "matches": results,
            "result_type": "INVESTIGATION_LEAD",
            "is_identification": False,
            "requires_human_review": True,
            "disclaimer": LEAD_DISCLAIMER,
        }


def _perturb_vector(base: Sequence[float], noise_scale: float, rng: random.Random) -> List[float]:
    noisy = [v + rng.gauss(0.0, noise_scale) for v in base]
    return l2_normalize(noisy)


def _correlate_impostor(base: Sequence[float], alpha: float, rng: random.Random) -> List[float]:
    """Create an impostor vector with controlled structural similarity (hard lookalike)."""
    other = l2_normalize([rng.gauss(0.0, 1.0) for _ in range(len(base))])
    blended = [alpha * b + (1.0 - alpha) * o for b, o in zip(base, other)]
    return l2_normalize(blended)


@dataclass
class LabeledPair:
    pair_id: str
    is_same_person: bool
    condition: str
    reference_embedding: List[float]
    probe_embedding: List[float]
    blur_score: float
    lighting_score: float
    pose_angle: float


def build_benchmark_dataset(seed: int = 2026) -> List[LabeledPair]:
    """
    Build a reproducible 240-pair evaluation dataset modeling realistic CCTV matching conditions:
    - clean_frontal (30 genuine, 30 impostor)
    - low_light_cctv (30 genuine, 30 impostor)
    - motion_blur_and_pose (30 genuine, 30 impostor)
    - hard_lookalikes (30 genuine, 30 lookalike impostor)
    """
    rng = random.Random(seed)
    pairs: List[LabeledPair] = []

    scenarios = [
        # (condition, g_noise_range, imp_alpha_range, blur_range, light_range, pose_range)
        ("clean_frontal", (0.012, 0.024), (0.05, 0.35), (82.0, 96.0), (80.0, 95.0), (2.0, 10.0)),
        ("low_light_cctv", (0.022, 0.038), (0.18, 0.48), (66.0, 84.0), (48.0, 66.0), (5.0, 16.0)),
        ("motion_blur_and_pose", (0.028, 0.048), (0.22, 0.54), (44.0, 68.0), (58.0, 78.0), (14.0, 26.0)),
        ("hard_lookalikes", (0.016, 0.032), (0.38, 0.64), (76.0, 92.0), (72.0, 90.0), (3.0, 14.0)),
    ]

    for cond, g_range, imp_range, b_rng, l_rng, p_rng in scenarios:
        for i in range(30):
            base = l2_normalize([rng.gauss(0.0, 1.0) for _ in range(EMBEDDING_DIM)])
            genuine_probe = _perturb_vector(base, rng.uniform(*g_range), rng)
            pairs.append(
                LabeledPair(
                    pair_id=f"{cond}-GEN-{i+1:02d}",
                    is_same_person=True,
                    condition=cond,
                    reference_embedding=base,
                    probe_embedding=genuine_probe,
                    blur_score=rng.uniform(*b_rng),
                    lighting_score=rng.uniform(*l_rng),
                    pose_angle=rng.uniform(*p_rng),
                )
            )

            impostor_probe = _correlate_impostor(base, rng.uniform(*imp_range), rng)
            pairs.append(
                LabeledPair(
                    pair_id=f"{cond}-IMP-{i+1:02d}",
                    is_same_person=False,
                    condition=cond,
                    reference_embedding=base,
                    probe_embedding=impostor_probe,
                    blur_score=rng.uniform(*b_rng),
                    lighting_score=rng.uniform(*l_rng),
                    pose_angle=rng.uniform(*p_rng),
                )
            )

    return pairs


def evaluate_matcher(
    threshold: float = 0.75,
    dataset: Optional[List[LabeledPair]] = None,
    apply_quality_gate: bool = False,
) -> Dict[str, object]:
    """
    Run labeled genuine/impostor evaluation and measure how often face matching is wrong.

    Reports confusion matrix, False Match Rate (FMR), False Non-Match Rate (FNMR),
    False Discovery Rate (FDR), overall error rate, and per-condition breakdown.
    """
    pairs = dataset if dataset is not None else build_benchmark_dataset()

    tp = fp = tn = fn = 0
    by_condition: Dict[str, Dict[str, int]] = {}

    for pair in pairs:
        if pair.condition not in by_condition:
            by_condition[pair.condition] = {"tp": 0, "fp": 0, "tn": 0, "fn": 0}

        sim = cosine_similarity(pair.reference_embedding, pair.probe_embedding)
        passes_gate = True
        if apply_quality_gate:
            q = assess_face_quality(pair.blur_score, pair.lighting_score, pair.pose_angle)
            passes_gate = bool(q["passes_quality_gate"])

        predicted_lead = passes_gate and (sim >= threshold)

        if pair.is_same_person and predicted_lead:
            tp += 1
            by_condition[pair.condition]["tp"] += 1
        elif not pair.is_same_person and predicted_lead:
            fp += 1
            by_condition[pair.condition]["fp"] += 1
        elif not pair.is_same_person and not predicted_lead:
            tn += 1
            by_condition[pair.condition]["tn"] += 1
        else:
            fn += 1
            by_condition[pair.condition]["fn"] += 1

    total = len(pairs)
    genuine_total = tp + fn
    impostor_total = fp + tn
    predicted_positive = tp + fp

    fmr = (fp / impostor_total) if impostor_total else 0.0
    fnmr = (fn / genuine_total) if genuine_total else 0.0
    fdr = (fp / predicted_positive) if predicted_positive else 0.0
    error_rate = ((fp + fn) / total) if total else 0.0
    precision = (tp / predicted_positive) if predicted_positive else 0.0
    recall = (tp / genuine_total) if genuine_total else 0.0
    f1 = (2 * precision * recall / (precision + recall)) if (precision + recall) else 0.0

    condition_metrics: Dict[str, Dict[str, float]] = {}
    for cond, counts in by_condition.items():
        c_total = sum(counts.values())
        c_gen = counts["tp"] + counts["fn"]
        c_imp = counts["fp"] + counts["tn"]
        c_pred = counts["tp"] + counts["fp"]
        condition_metrics[cond] = {
            "total": c_total,
            "tp": counts["tp"],
            "fp": counts["fp"],
            "tn": counts["tn"],
            "fn": counts["fn"],
            "false_match_rate": round((counts["fp"] / c_imp) if c_imp else 0.0, 4),
            "false_non_match_rate": round((counts["fn"] / c_gen) if c_gen else 0.0, 4),
            "false_discovery_rate": round((counts["fp"] / c_pred) if c_pred else 0.0, 4),
            "error_rate": round(((counts["fp"] + counts["fn"]) / c_total) if c_total else 0.0, 4),
        }

    return {
        "threshold": round(threshold, 2),
        "apply_quality_gate": apply_quality_gate,
        "total_pairs": total,
        "genuine_pairs": genuine_total,
        "impostor_pairs": impostor_total,
        "confusion_matrix": {"tp": tp, "fp": fp, "tn": tn, "fn": fn},
        "false_match_rate": round(fmr, 4),
        "false_non_match_rate": round(fnmr, 4),
        "false_discovery_rate": round(fdr, 4),
        "overall_error_rate": round(error_rate, 4),
        "precision": round(precision, 4),
        "recall": round(recall, 4),
        "f1_score": round(f1, 4),
        "by_condition": condition_metrics,
        "human_review_conclusion": (
            f"At threshold {threshold:.2f}, {fp} false leads occurred (FMR={fmr*100:.1f}%, "
            f"FDR={fdr*100:.1f}%) and {fn} true matches were missed (FNMR={fnmr*100:.1f}%). "
            "Every surfaced match must be verified by a human investigator."
        ),
    }


def evaluate_threshold_sweep(
    thresholds: Optional[List[float]] = None,
    apply_quality_gate: bool = False,
) -> Dict[str, object]:
    """Run error-rate evaluation across multiple similarity thresholds."""
    sweep_points = thresholds or [0.55, 0.65, 0.70, 0.75, 0.80, 0.85, 0.90]
    dataset = build_benchmark_dataset()
    results = [
        evaluate_matcher(threshold=t, dataset=dataset, apply_quality_gate=apply_quality_gate)
        for t in sweep_points
    ]
    return {
        "dataset_size": len(dataset),
        "sweep": results,
        "disclaimer": LEAD_DISCLAIMER,
    }


def build_default_matcher() -> FaceMatcher:
    """Create a FaceMatcher pre-populated with consented demo reference embeddings."""
    rng = random.Random(42)
    demo_cases = [
        ("MP-2026-0001", "Aarav Sharma"),
        ("MP-2026-0002", "Priya Verma"),
        ("MP-2026-0003", "Rajesh Kumar"),
        ("MP-2026-0004", "Ananya Roy"),
    ]
    matcher = FaceMatcher()
    for case_id, name in demo_cases:
        vec = l2_normalize([rng.gauss(0.0, 1.0) for _ in range(EMBEDDING_DIM)])
        matcher.add_profile(
            ReferenceProfile(
                case_id=case_id,
                missing_person_name=name,
                embedding=vec,
                consent_granted=True,
            )
        )
    return matcher
