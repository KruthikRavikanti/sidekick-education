"""Deliberately narrow request and response models; hashes never leave the API."""
import re
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field, field_validator

# A child's school grade, kindergarten through grade 12.
Grade = Literal['K', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12']
Avatar = Literal['fox', 'owl', 'bear', 'bunny', 'cat', 'panda']


class Model(BaseModel):
    model_config = ConfigDict(extra='forbid', strict=True)


class Credentials(Model):
    email: str = Field(max_length=254)
    password: str = Field(min_length=1, max_length=128)


class KidInput(Model):
    firstName: str = Field(min_length=1, max_length=40)
    grade: Grade
    avatarKey: Avatar

    @field_validator('firstName')
    @classmethod
    def valid_name(cls, value):
        name = value.strip()
        if not name or any(ord(char) < 32 for char in name):
            raise ValueError('Use a first name or nickname')
        return name


class NewKid(KidInput):
    # Made once by each Add child form, so a form sent twice on a bad connection adds one child.
    requestKey: str | None = Field(default=None, min_length=8, max_length=80)


class KidView(KidInput):
    id: str


class PickerKid(Model):
    id: str
    firstName: str
    avatarKey: Avatar


class ProfilesView(Model):
    profiles: list[KidView]


class PickerView(Model):
    profiles: list[PickerKid]


class SessionView(Model):
    mode: Literal['picker', 'kid', 'parent']
    activeKidProfileId: str | None
    activeKid: KidView | None
    parentExpiresAt: float | None
    version: int
    verificationRequired: bool = False


class ChooseKid(Model):
    profileId: str = Field(min_length=1, max_length=80)


class Pin(Model):
    pin: str = Field(min_length=4, max_length=6)

    @field_validator('pin')
    @classmethod
    def valid_pin(cls, value):
        if not re.fullmatch(r'[0-9]{4,6}', value):
            raise ValueError('Use a 4 to 6 digit PIN')
        return value


class NewPin(Pin):
    confirmPin: str = Field(min_length=4, max_length=6)


class SetupPin(NewPin):
    password: str | None = Field(default=None, min_length=1, max_length=128)


class ChangePin(NewPin):
    currentPin: str = Field(min_length=4, max_length=6)


class PasswordChange(Model):
    currentPassword: str = Field(min_length=1, max_length=128)
    newPassword: str = Field(min_length=1, max_length=128)


class GateView(Model):
    pinSetupRequired: bool
    lockedUntil: float | None
    # How long the wait still is. A device with a wrong clock can use this and not lockedUntil.
    lockedSeconds: int | None = None
    hasPassword: bool = True
    googleConnected: bool = False
    googleReauthRequired: bool = True


class CsrfView(Model):
    csrfToken: str


class OkView(Model):
    ok: bool = True


class SettingsView(Model):
    email: str
    hasPassword: bool = True
    googleConnected: bool = False
    googleAvailable: bool = False
    emailVerified: bool = False
