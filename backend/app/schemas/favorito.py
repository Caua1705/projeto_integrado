from pydantic import BaseModel, ConfigDict

from app.schemas.livro import LivroResposta


class FavoritoResposta(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    livro: LivroResposta
