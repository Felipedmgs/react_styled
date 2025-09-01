import { styled } from "styled-components";
import BotaoIcone from "../../BotaoIcone";

const Figure = styled.figure`
  width: ${(props) => (props.$expandida ? "100%" : "460px")};
  max-width: 100%;
  margin: 0;
  display: flex;
  flex-direction: column;

  & > img {
    display: block;
    width: 100%;
    height: auto;
    border-radius: 20px 20px 0 0;
    max-height: 86vh;
    object-fit: contain;
  }

  figcaption {
    background-color: #001634;
    border-radius: 0 0 20px 20px;
    color: white;
    box-sizing: border-box;
    padding: 12px;
    h3 { font-family: "GandhiSansBold"; }
    h4 { flex-grow: 1; }
    h3, h4 { margin: 0; font-size: 16px; }
  }
`;

const Rodape = styled.footer`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
`;

export default function Imagem({ foto, expandida = false, aoZoomSolicitado, aoAlternarFavorito }) {
  // 1) Guarda defensiva: se não veio objeto válido, não renderiza
  if (!foto || typeof foto !== "object" || typeof foto.id === "undefined") {
    return null;
  }

  // 2) Base da API (env do Vite, senão localhost)
  const API_BASE =
    (typeof import.meta !== "undefined" &&
      import.meta?.env?.VITE_API_BASE) ||
    "http://localhost:3001";

  // 3) Pega a URL “bruta” com segurança (string ou vazio)
  const rawUrl =
    typeof foto.imageUrl === "string"
      ? foto.imageUrl
      : typeof foto.path === "string"
      ? foto.path
      : "";

  // 4) Monta o src final:
  //    - Se começar com /api → prefixa API_BASE
  //    - Se já for absoluta → usa como está
  //    - Se não houver rawUrl → fallback para rota do backend que você já testou
  const srcImagem = rawUrl
    ? rawUrl.startsWith("/api")
      ? `${API_BASE}${rawUrl}`
      : rawUrl
    : `${API_BASE}/api/fotos/${foto.id}/imagem`;

  const altImagem = foto.titulo || `Foto ${foto.id}`;

  // Ícone de favorito simples e seguro
  const iconeFavorito = foto.favorita
    ? "/icones/favorito-ativo.png"
    : "/icones/favorito.png";

  const onImgError = (e) => {
    if (e.currentTarget.dataset.fallbackApplied) return;
    e.currentTarget.dataset.fallbackApplied = "1";
    e.currentTarget.src = "/placeholders/sem-imagem.png"; // opcional: coloque esse arquivo em /public
  };


  return (
    <Figure $expandida={expandida} id={`foto-${foto.id}`}>
      <img
        src={srcImagem}
        alt={altImagem}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={onImgError}
      />

      <figcaption>
        <h3>{foto.titulo ?? `Foto #${foto.id}`}</h3>
        <Rodape>
          <h4>{foto.fonte ?? ""}</h4>

          <BotaoIcone
            onClick={() => aoAlternarFavorito?.(foto)}
            aria-label={foto.favorita ? "Remover dos favoritos" : "Adicionar aos favoritos"}
            aria-pressed={!!foto.favorita}
            title={foto.favorita ? "Desfavoritar" : "Favoritar"}
          >
            <img src={iconeFavorito} alt="" aria-hidden="true" />
          </BotaoIcone>

          {!expandida && (
            <BotaoIcone
              onClick={() => aoZoomSolicitado?.(foto)}
              aria-label="Ampliar imagem"
              title="Ampliar"
            >
              <img src="/icones/expandir.png" alt="" aria-hidden="true" />
            </BotaoIcone>
          )}
        </Rodape>
      </figcaption>
    </Figure>
  );
}
