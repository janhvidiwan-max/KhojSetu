"""
Unit and empirical error-rate tests for ReturnHome AI Face Matching Service.
Run with: python -m unittest discover -s ai-service/tests -v
"""

import os
import sys
import unittest

AI_SERVICE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if AI_SERVICE_DIR not in sys.path:
    sys.path.insert(0, AI_SERVICE_DIR)

from fastapi.testclient import TestClient  # noqa: E402
from face_matcher import (  # noqa: E402
    EMBEDDING_DIM,
    FaceMatcher,
    ReferenceProfile,
    assess_face_quality,
    build_benchmark_dataset,
    cosine_similarity,
    deterministic_embedding_from_bytes,
    evaluate_matcher,
    evaluate_threshold_sweep,
)
from main import app  # noqa: E402


class TestFaceMatcherSafetyAndConsent(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(app)

    def test_detect_face_requires_consent(self):
        resp = self.client.post(
            "/api/ai/detect-face",
            files={"file": ("face.jpg", b"fake-jpeg-bytes", "image/jpeg")},
            data={"consent_granted": "false"},
        )
        self.assertEqual(resp.status_code, 400)
        self.assertIn("consent", resp.json()["detail"].lower())

    def test_generate_embedding_requires_consent(self):
        resp = self.client.post(
            "/api/ai/generate-embedding",
            files={"file": ("face.jpg", b"fake-jpeg-bytes", "image/jpeg")},
        )
        self.assertEqual(resp.status_code, 400)
        self.assertIn("consent", resp.json()["detail"].lower())

        ok_resp = self.client.post(
            "/api/ai/generate-embedding",
            files={"file": ("face.jpg", b"fake-jpeg-bytes", "image/jpeg")},
            data={"consent_granted": "true"},
        )
        self.assertEqual(ok_resp.status_code, 200)
        body = ok_resp.json()
        self.assertTrue(body["consent_recorded"])
        self.assertEqual(body["dimension"], EMBEDDING_DIM)
        self.assertEqual(len(body["embedding"]), EMBEDDING_DIM)

    def test_matcher_rejects_unconsented_reference_profile(self):
        matcher = FaceMatcher()
        vec = deterministic_embedding_from_bytes(b"person-a")
        with self.assertRaises(ValueError):
            matcher.add_profile(
                ReferenceProfile(
                    case_id="MP-2026-9999",
                    missing_person_name="Test Subject",
                    embedding=vec,
                    consent_granted=False,
                )
            )

    def test_every_match_is_lead_never_identification(self):
        ref_vec = deterministic_embedding_from_bytes(b"person-ref-1")
        resp = self.client.post(
            "/api/ai/search-match",
            json={
                "embedding": ref_vec,
                "top_k": 5,
                "min_confidence": 0.65,
                "gallery": [
                    {
                        "case_id": "MP-2026-1001",
                        "missing_person_name": "Consented Case",
                        "embedding": ref_vec,
                        "consent_granted": True,
                    },
                    {
                        "case_id": "MP-2026-1002",
                        "missing_person_name": "Unconsented Case",
                        "embedding": ref_vec,
                        "consent_granted": False,
                    },
                ],
            },
        )
        self.assertEqual(resp.status_code, 200)
        data = resp.json()
        self.assertFalse(data["is_identification"])
        self.assertTrue(data["requires_human_review"])
        self.assertEqual(data["result_type"], "INVESTIGATION_LEAD")
        self.assertEqual(data["results_count"], 1)  # Unconsented profile excluded

        lead = data["matches"][0]
        self.assertEqual(lead["case_id"], "MP-2026-1001")
        self.assertFalse(lead["is_identification"])
        self.assertTrue(lead["requires_human_review"])
        self.assertEqual(lead["result_type"], "INVESTIGATION_LEAD")
        self.assertEqual(lead["status"], "POTENTIAL_MATCH")
        self.assertEqual(lead["verification_state"], "PENDING_HUMAN_VERIFICATION")
        self.assertIn("human verification", lead["advisory"].lower())

    def test_quality_gate_blocks_severely_degraded_probe(self):
        ref_vec = deterministic_embedding_from_bytes(b"person-ref-2")
        resp = self.client.post(
            "/api/ai/search-match",
            json={
                "embedding": ref_vec,
                "blur_score": 25.0,
                "lighting_score": 30.0,
                "pose_angle": 40.0,
                "gallery": [
                    {
                        "case_id": "MP-2026-2001",
                        "missing_person_name": "Test Case",
                        "embedding": ref_vec,
                        "consent_granted": True,
                    }
                ],
            },
        )
        self.assertEqual(resp.status_code, 200)
        data = resp.json()
        self.assertTrue(data["blocked_by_quality_gate"])
        self.assertEqual(data["results_count"], 0)
        self.assertFalse(data["is_identification"])
        self.assertTrue(len(data["quality"]["quality_warnings"]) >= 3)

    def test_video_analysis_returns_lead_only_results(self):
        resp = self.client.post(
            "/api/ai/analyze-video",
            data={"case_id": "MP-2026-0001", "camera_id": "CAM-01"},
            files={"video": ("clip.mp4", b"video-payload-123", "video/mp4")},
        )
        self.assertEqual(resp.status_code, 200)
        data = resp.json()
        self.assertFalse(data["is_identification"])
        self.assertTrue(data["requires_human_review"])
        self.assertEqual(data["result_type"], "INVESTIGATION_LEAD")
        for match in data["potential_matches"]:
            self.assertFalse(match["is_identification"])
            self.assertTrue(match["requires_human_review"])
            self.assertEqual(match["result_type"], "INVESTIGATION_LEAD")


class TestErrorRateEvaluation(unittest.TestCase):
    def test_cosine_similarity_properties(self):
        v1 = deterministic_embedding_from_bytes(b"alpha")
        v2 = deterministic_embedding_from_bytes(b"beta")
        self.assertAlmostEqual(cosine_similarity(v1, v1), 1.0, places=5)
        self.assertLess(abs(cosine_similarity(v1, v2)), 0.35)

    def test_error_rate_benchmark_and_threshold_tradeoff(self):
        dataset = build_benchmark_dataset(seed=2026)
        self.assertEqual(len(dataset), 240)

        sweep = evaluate_threshold_sweep(
            thresholds=[0.55, 0.65, 0.70, 0.75, 0.80, 0.85, 0.90],
            apply_quality_gate=False,
        )["sweep"]

        # Verify threshold tradeoff: raising threshold cannot increase False Match Rate
        # and cannot decrease False Non-Match Rate
        for earlier, later in zip(sweep, sweep[1:]):
            self.assertGreaterEqual(earlier["false_match_rate"], later["false_match_rate"])
            self.assertLessEqual(earlier["false_non_match_rate"], later["false_non_match_rate"])

        # Measure error rate at recommended triage threshold (0.75)
        eval_75 = evaluate_matcher(threshold=0.75, dataset=dataset, apply_quality_gate=False)
        self.assertEqual(eval_75["total_pairs"], 240)
        self.assertGreater(eval_75["false_match_rate"], 0.0)  # Lookalikes cause real false leads
        self.assertLess(eval_75["overall_error_rate"], 0.25)
        self.assertEqual(eval_75["by_condition"]["clean_frontal"]["error_rate"], 0.0)
        self.assertGreater(
            eval_75["by_condition"]["hard_lookalikes"]["false_match_rate"],
            eval_75["by_condition"]["clean_frontal"]["false_match_rate"],
        )

        # Print measurable error-rate summary for test log visibility
        print("\n[Face Matching Error-Rate Evaluation Summary]")
        for row in sweep:
            print(
                f"  threshold={row['threshold']:.2f} | "
                f"FMR={row['false_match_rate']*100:5.1f}% | "
                f"FNMR={row['false_non_match_rate']*100:5.1f}% | "
                f"FDR={row['false_discovery_rate']*100:5.1f}% | "
                f"OverallError={row['overall_error_rate']*100:5.1f}%"
            )

    def test_evaluate_error_rate_endpoint(self):
        client = TestClient(app)
        resp = client.post(
            "/api/ai/evaluate-error-rate",
            json={"threshold": 0.75, "apply_quality_gate": True},
        )
        self.assertEqual(resp.status_code, 200)
        body = resp.json()
        self.assertTrue(body["success"])
        self.assertIn("false_match_rate", body["evaluation"])
        self.assertIn("false_non_match_rate", body["evaluation"])
        self.assertIn("overall_error_rate", body["evaluation"])
        self.assertTrue(len(body["threshold_sweep"]) >= 5)


if __name__ == "__main__":
    unittest.main()
