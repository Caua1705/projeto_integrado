import { useCallback, useEffect, useState } from "react";
import { desfavoritar, favoritar, listarFavoritos } from "../services/favoritos";
import { mensagemDeErro } from "../utils/erros";

// Guarda os livros favoritos do usuário e alterna um livro entre favorito e não favorito.
export default function useFavoritos() {
  const [livros, setLivros] = useState(null); // null = carregando
  const [erro, setErro] = useState("");
  const [pendentes, setPendentes] = useState(() => new Set());

  const carregar = useCallback(
    (signal) =>
      listarFavoritos(signal)
        .then((dados) => {
          setLivros(dados);
          setErro("");
        })
        .catch((error) => {
          if (!signal?.aborted) setErro(mensagemDeErro(error, "Não foi possível carregar seus favoritos."));
        }),
    [],
  );

  useEffect(() => {
    const controller = new AbortController();
    carregar(controller.signal);
    return () => controller.abort();
  }, [carregar]);

  const ehFavorito = useCallback(
    (id) => Boolean(livros?.some((livro) => livro.id === id)),
    [livros],
  );

  const alternar = useCallback(
    async (livro) => {
      if (pendentes.has(livro.id)) return;
      const era = ehFavorito(livro.id);
      setPendentes((atual) => new Set(atual).add(livro.id));
      // Atualiza a tela na hora e desfaz se a API recusar
      setLivros((atual) =>
        era ? (atual || []).filter((item) => item.id !== livro.id) : [...(atual || []), livro],
      );
      setErro("");
      try {
        if (era) await desfavoritar(livro.id);
        else await favoritar(livro.id);
      } catch (error) {
        setLivros((atual) =>
          era ? [...(atual || []), livro] : (atual || []).filter((item) => item.id !== livro.id),
        );
        setErro(mensagemDeErro(error, "Não foi possível atualizar seus favoritos."));
        if (error?.response?.status === 404) carregar();
      } finally {
        setPendentes((atual) => {
          const proximo = new Set(atual);
          proximo.delete(livro.id);
          return proximo;
        });
      }
    },
    [ehFavorito, pendentes, carregar],
  );

  return { livros, erro, ehFavorito, alternar, pendente: (id) => pendentes.has(id), recarregar: carregar };
}
