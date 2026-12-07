from pydantic import BaseModel, ConfigDict


class LivroCriar(BaseModel):
    titulo: str
    autor: str
    area_conhecimento: str
    editora: str
    ano_publicacao: int


class LivroResposta(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    titulo: str
    autor: str
    area_conhecimento: str
    editora: str
    ano_publicacao: int


class LivroAtualizar(BaseModel):
    titulo: str | None = None
    autor: str | None = None
    area_conhecimento: str | None = None
    editora: str | None = None
    ano_publicacao: int | None = None
