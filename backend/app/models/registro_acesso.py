from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Integer, String, func
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class RegistroAcesso(Base):
    __tablename__ = "registro_acesso"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    usuario_id: Mapped[int] = mapped_column(ForeignKey("usuario.id", ondelete="CASCADE"))
    livro_id: Mapped[int] = mapped_column(ForeignKey("livro.id", ondelete="CASCADE"))
    tipo: Mapped[str] = mapped_column(String)
    data_hora: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
