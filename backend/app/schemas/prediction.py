import math
from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field, StrictFloat, StrictInt, field_validator

from backend.app.core.config import CONTINUOUS_FEATURES

BinaryValue = Annotated[StrictInt, Field(ge=0, le=1)]
EducationValue = Annotated[StrictInt, Field(ge=1, le=4)]
ContinuousValue = StrictInt | StrictFloat


class PredictionRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)

    male: BinaryValue | None = Field(description="Binary value: 0 or 1; null is imputed.")
    age: ContinuousValue | None = Field(description="Finite numeric value; null is imputed.")
    education: EducationValue | None = Field(
        description="Education category: 1, 2, 3, or 4; null is imputed."
    )
    currentSmoker: BinaryValue | None = Field(
        description="Binary value: 0 or 1; null is imputed."
    )
    cigsPerDay: ContinuousValue | None = Field(
        description="Finite numeric value; null is imputed."
    )
    BPMeds: BinaryValue | None = Field(description="Binary value: 0 or 1; null is imputed.")
    prevalentStroke: BinaryValue | None = Field(
        description="Binary value: 0 or 1; null is imputed."
    )
    prevalentHyp: BinaryValue | None = Field(
        description="Binary value: 0 or 1; null is imputed."
    )
    diabetes: BinaryValue | None = Field(description="Binary value: 0 or 1; null is imputed.")
    totChol: ContinuousValue | None = Field(
        description="Finite numeric value; null is imputed."
    )
    sysBP: ContinuousValue | None = Field(description="Finite numeric value; null is imputed.")
    diaBP: ContinuousValue | None = Field(description="Finite numeric value; null is imputed.")
    BMI: ContinuousValue | None = Field(description="Finite numeric value; null is imputed.")
    heartRate: ContinuousValue | None = Field(
        description="Finite numeric value; null is imputed."
    )
    glucose: ContinuousValue | None = Field(
        description="Finite numeric value; null is imputed."
    )

    @field_validator(*CONTINUOUS_FEATURES)
    @classmethod
    def reject_non_finite_numbers(cls, value: int | float | None) -> int | float | None:
        if value is not None:
            try:
                finite = math.isfinite(value)
            except OverflowError:
                finite = False
            if not finite:
                raise ValueError("Continuous features must be finite numbers.")
        return value
