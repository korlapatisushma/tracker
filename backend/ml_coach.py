from typing import Any


def _dot(a: list[float], b: list[float]) -> float:
    return sum(x * y for x, y in zip(a, b))


def _train_linear_trend(values: list[float]) -> tuple[float, float]:
    """Fit a simple least-squares linear regression y = m*x + b over recent days."""
    n = len(values)
    if n < 2:
        return 0.0, (values[0] if values else 0.5)
    xs = [float(i) for i in range(n)]
    mean_x = sum(xs) / n
    mean_y = sum(values) / n
    denom = sum((x - mean_x) ** 2 for x in xs)
    if denom == 0:
        return 0.0, mean_y
    slope = sum((x - mean_x) * (y - mean_y) for x, y in zip(xs, values)) / denom
    intercept = mean_y - slope * mean_x
    return slope, intercept


def generate_ml_recommendation(state: dict[str, Any]) -> dict[str, Any]:
    """Train a lightweight adaptive habit model on SQLite daily history to tailor tomorrow."""
    history: dict[str, dict[str, int]] = state.get("history") or {}
    sorted_days = sorted(history.keys())[-14:]  # last 14 days

    if not sorted_days:
        daily = state.get("daily") or {}
        history_rows = [
            {
                "tasks": len([v for v in (daily.get("completedTasks") or {}).values() if v]),
                "water": int(daily.get("waterGlasses") or 0),
                "meals": len([v for v in (daily.get("meals") or {}).values() if v]),
                "workout": len([v for v in (daily.get("workout") or {}).values() if v]),
            }
        ]
    else:
        history_rows = [history[d] for d in sorted_days]

    # Normalized daily completion scores (0.0 to 1.0)
    task_scores = [min(1.0, r.get("tasks", 0) / 12.0) for r in history_rows]
    water_scores = [min(1.0, r.get("water", 0) / 8.0) for r in history_rows]
    meal_scores = [min(1.0, r.get("meals", 0) / 5.0) for r in history_rows]
    workout_scores = [min(1.0, r.get("workout", 0) / 5.0) for r in history_rows]

    # Feature-weighted composite score per day
    weights = [0.40, 0.20, 0.25, 0.15]
    composite_series = [
        _dot([t, w, m, wo], weights)
        for t, w, m, wo in zip(task_scores, water_scores, meal_scores, workout_scores)
    ]

    slope, intercept = _train_linear_trend(composite_series)
    next_x = float(len(composite_series))
    predicted_raw = max(0.15, min(0.98, slope * next_x + intercept))
    predicted_pct = round(predicted_raw * 100)

    avg_task = sum(task_scores) / len(task_scores)
    avg_water = sum(water_scores) / len(water_scores)
    avg_meal = sum(meal_scores) / len(meal_scores)
    avg_workout = sum(workout_scores) / len(workout_scores)

    # Identify weakest habit pillar for tomorrow's adaptive adjustment
    pillars = {
        "Study & Daily Tasks": avg_task,
        "Hydration (8 Glasses)": avg_water,
        "Calorie Surplus Meals": avg_meal,
        "Home Workout": avg_workout,
    }
    weakest_name, weakest_score = min(pillars.items(), key=lambda kv: kv[1])

    # Adaptive study load recommendation based on trend & completion
    if predicted_pct >= 75:
        study_mode = "Deep Sprint (75m at 8:45 PM + 20m Commute)"
        coach_note = "Momentum is high! Push hands-on FastAPI/RAG coding tomorrow night."
    elif predicted_pct >= 45:
        study_mode = "Balanced Sprint (50m at 8:45 PM + 15m Commute)"
        coach_note = "Steady pace. Protect your 2×25m focus blocks and keep habits light."
    else:
        study_mode = "Recovery Micro-Sprint (25m at 8:45 PM + 10m Commute)"
        coach_note = "Low completion trend detected—shrinking tomorrow's study load so you don't burn out."

    adjustments = []
    if avg_water < 0.6:
        adjustments.append("Hydration lag detected: Fill a 1L bottle at 9:00 AM before leaving for office.")
    if avg_meal < 0.6:
        adjustments.append("Calorie gap detected: Prioritize the 8:30 AM 600 kcal shake before your commute.")
    if avg_workout < 0.4:
        adjustments.append("Workout missed recently: Do just 2 sets of Push-ups + Squats at 7:45 AM.")
    if not adjustments:
        adjustments.append(f"Weakest area is {weakest_name} ({round(weakest_score * 100)}%)—give it extra focus tomorrow.")

    return {
        "days_analyzed": len(history_rows),
        "predicted_consistency_pct": predicted_pct,
        "trend_direction": "up" if slope > 0.01 else ("down" if slope < -0.01 else "steady"),
        "adaptive_study_mode": study_mode,
        "weakest_pillar": weakest_name,
        "coach_note": coach_note,
        "tomorrow_adjustments": adjustments,
    }

