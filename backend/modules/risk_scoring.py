def calculate_risk(results: dict) -> float:
    """
    Calculates final risk score from aggregated component scores.
    Risk score: 0.0 (Perfectly safe) to 1.0 (Highly Risky / Fake)
    """
    weights = []
    
    # ELA (higher score = more error level variance = higher risk)
    if results.get("ela_score") is not None:
        risk_contribution = results["ela_score"]
        weights.append((risk_contribution, 0.30))
        
    # Metadata (True = suspicious tool used = max risk)
    if results.get("metadata_flag") is not None:
        risk_contribution = 1.0 if results["metadata_flag"] else 0.0
        weights.append((risk_contribution, 0.15))
        
    # Noise Score (higher noise variance usually means lower risk of smooth cloning,
    # but our module returned tamper_risk directly)
    if results.get("noise_score") is not None:
        risk_contribution = results["noise_score"]
        weights.append((risk_contribution, 0.20))
        
    # Template Matching (lower structurally correct score = poor layout = higher risk)
    if results.get("template_score") is not None:
        risk_contribution = 1.0 - results["template_score"]
        weights.append((risk_contribution, 0.15))

    # Semantic Consistency (lower score = logical inconsistencies = higher risk)
    if results.get("semantic_score") is not None:
        risk_contribution = 1.0 - results["semantic_score"]
        weights.append((risk_contribution, 0.20))

    if not weights:
        return 0.0
        
    weighted_sum = sum([val * w for val, w in weights])
    total_weight = sum([w for val, w in weights])
    
    if total_weight == 0:
        return 0.0
        
    final_risk = float(weighted_sum / total_weight)
    return round(final_risk, 4)

def determine_status(risk_score: float) -> str:
    """
    Returns the status string based on risk score thresholds.
    """
    if risk_score <= 0.35:
        return "Auto Approved"
    elif risk_score <= 0.65:
        return "Warning"
    else:
        return "High Risk"
