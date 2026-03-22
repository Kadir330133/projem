from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers.auth import router as auth_router
from app.routers.attendance import router as attendance_router
from app.routers.report import router as report_router
from app.routers.cage import router as cage_router
from app.routers.dive_task import router as dive_task_router
from app.routers.dive_log import router as dive_log_router
from app.routers.user_management import router as user_management_router
from app.routers.company_module_router import router as company_module_router
from app.routers.company_router import router as company_router

app = FastAPI(title="AquaMind V2 API")


app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {"message": "AquaMind V2 API çalışıyor"}


# 🔐 AUTH
app.include_router(auth_router)

# 📊 OPERASYON MODÜLLERİ
app.include_router(attendance_router)
app.include_router(report_router)
app.include_router(cage_router)
app.include_router(dive_task_router)
app.include_router(dive_log_router)

# 👥 USER
app.include_router(user_management_router)

# 🧠 SaaS CORE
app.include_router(company_module_router)
app.include_router(company_router)