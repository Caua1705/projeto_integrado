from datetime import datetime

from sqlalchemy import DateTime, Integer, String, func
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class Livro(Base):
    __tablename__ = "livro"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    titulo: Mapped[str] = mapped_column(String)
    autor: Mapped[str] = mapped_column(String)
    area_conhecimento: Mapped[str] = mapped_column(String)
    editora: Mapped[str] = mapped_column(String)
    ano_publicacao: Mapped[int] = mapped_column(Integer)
    arquivo_caminho: Mapped[str] = mapped_column(String)
    criado_em: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
