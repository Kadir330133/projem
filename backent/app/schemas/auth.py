from pydantic import BaseModel, EmailStr, Field


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1, max_length=255)


class UserAuthResponse(BaseModel):
    id: int
    company_id: int | None = None
    city_id: int | None = None
    system_id: int | None = None
    full_name: str
    email: EmailStr
    role: str
    is_active: bool


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserAuthResponse


class ChangePasswordRequest(BaseModel):
    current_password: str = Field(..., min_length=1, max_length=255)
    new_password: str = Field(..., min_length=6, max_length=255)


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    token: str = Field(..., min_length=1)
    new_password: str = Field(..., min_length=6, max_length=255)


class AdminResetPasswordRequest(BaseModel):
    target_user_id: int
    new_password: str = Field(..., min_length=6, max_length=255)


class MessageResponse(BaseModel):
    message: str


class PasswordResetStartResponse(BaseModel):
    message: str
    reset_token: str | None = None