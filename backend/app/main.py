from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, engine
from app.models.favorito import Favorito
from app.models.livro import Livro
from app.models.registro_acesso import RegistroAcesso
from app.models.usuario import Usuario
from app.routers.auth import router as auth_router
from app.routers.estatistica import router as estatistica_router
from app.routers.favorito import router as favorito_router
from app.routers.livro import router as livro_router
from app.routers.relatorio import router as relatorio_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield


# Aplicação
app = FastAPI(title="Biblioteca Virtual API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(livro_router)
app.include_router(favorito_router)
app.include_router(relatorio_router)
app.include_router(estatistica_router)


@app.get("/health")
def health():
    return {"status": "ok"}
