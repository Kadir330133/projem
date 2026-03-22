from fastapi import HTTPException
from app.core.security import hash_password
from app.repositories.user_management_repository import UserManagementRepository

# TEST MODU: super_admin tüm rolleri açabilsin
ROLE_HIERARCHY = {
    "super_admin": ["company_owner", "city_manager", "system_manager", "engineer", "diver"],
    "company_owner": ["city_manager"],
    "city_manager": ["system_manager"],
    "system_manager": ["engineer", "diver"],
    "engineer": [],
    "diver": [],
    "viewer": []
}


def can_create_role(current_role, target_role):
    allowed = ROLE_HIERARCHY.get(current_role, [])
    return target_role in allowed


def create_user(current_user, payload):
    current_role = current_user.get("role")
    target_role = payload.role

    if not can_create_role(current_role, target_role):
        raise HTTPException(
            status_code=403,
            detail=f"{current_role} rolü {target_role} oluşturamaz"
        )

    company_id = current_user.get("company_id")
    city_id = current_user.get("city_id")
    system_id = current_user.get("system_id")

    if current_role == "super_admin":
        company_id = payload.company_id
        city_id = payload.city_id
        system_id = payload.system_id

    elif current_role == "company_owner":
        city_id = payload.city_id
        system_id = payload.system_id

    elif current_role == "city_manager":
        system_id = payload.system_id

    elif current_role == "system_manager":
        pass

    else:
        raise HTTPException(status_code=403, detail="Yetkiniz yok")

    hashed_password = hash_password(payload.password.strip())

    created = UserManagementRepository.create_user(
        company_id=company_id,
        city_id=city_id,
        system_id=system_id,
        full_name=payload.full_name.strip(),
        email=payload.email.strip().lower(),
        password=hashed_password,
        role=target_role,
        created_by=current_user.get("id")
    )

    return {
        "id": created[0],
        "full_name": created[4],
        "email": created[5],
        "role": created[6],
        "is_active": created[7]
    }


def get_users(current_user):
    return UserManagementRepository.get_users_by_system(
        current_user.get("system_id")
    )