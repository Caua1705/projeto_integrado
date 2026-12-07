from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Integer, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base
from app.models.livro import Livro


class Favorito(Base):
    __tablename__ = "favorito"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    usuario_id: Mapped[int] = mapped_column(ForeignKey("usuario.id", ondelete="CASCADE"))
    livro_id: Mapped[int] = mapped_column(ForeignKey("livro.id", ondelete="CASCADE"))
    criado_em: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    livro: Mapped[Livro] = relationship()
