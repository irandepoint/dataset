from typing import Literal

from pydantic import BaseModel, Field


class PredictionResponse(BaseModel):
    probability_class_1: float = Field(ge=0, le=1)
    probability_class_0: float = Field(ge=0, le=1)
    classification: Literal[0, 1]
    threshold_used: float = Field(ge=0, le=1)
    model_id: str
    disclaimer: str


class ModelInfoResponse(BaseModel):
    model_id: str
    model_type: str
    calibration_method: str
    threshold: float = Field(ge=0, le=1)
    feature_count: int
    feature_names: list[str]
    research_metrics: dict[str, float]


class PredictionSchemaResponse(BaseModel):
    feature_order: list[str]
    binary_features: list[str]
    continuous_features: list[str]
    education_categories: list[int]
    required_fields: bool
    nullable_fields: bool
    missing_value_behavior: str
