from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.usuario import Perfil, Usuario
from app.repositories import usuario as usuario_repositorio
from app.seguranca import ler_token

bearer = HTTPBearer(auto_error=False)


def usuario_logado(
    credenciais: HTTPAuthorizationCredentials | None = Depends(bearer),
    db: Session = Depends(get_db),
):
    if credenciais is None:
        raise HTTPException(status_code=401, detail="Não autorizado")

    usuario_id = ler_token(credenciais.credentials)

    if usuario_id is None:
        raise HTTPException(status_code=401, detail="Não autorizado")

    usuario = usuario_repositorio.buscar_por_id(db, usuario_id)

    if not usuario:
        raise HTTPException(status_code=401, detail="Não autorizado")

    if not usuario.ativo:
        raise HTTPException(status_code=403, detail="Usuário inativo")

    return usuario


def exigir_perfil(perfis: list[Perfil]):
    def verificar_perfil(usuario: Usuario = Depends(usuario_logado)):
        if usuario.perfil not in perfis:
            raise HTTPException(status_code=403, detail="Acesso negado")
        return usuario

    return verificar_perfil