// ./componentes/ModalZoom/index.jsx
import { styled } from "styled-components";
import { createPortal } from "react-dom";
import { useEffect } from "react";
import Imagem from "../Galeria/Imagem";
import BotaoIcone from "../BotaoIcone";

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,.7);
  display: grid;
  place-items: center;
  z-index: 9999;
`;

const Conteudo = styled.div`
  position: relative;
  display: grid;
  place-items: center;

  /* Moldura do modal */
  width: 99vw;
  max-width: 99vw;
  max-height: 97vh;
  overflow: auto;

  /* ===== Overrides no <figure> do <Imagem /> ===== */
  & > figure {
    width: 100% !important;     /* ocupa toda a largura do modal */
    max-width: 100%;
    max-height: 96vh;
    margin: 0;
    box-sizing: border-box;
  }

  /* ===== Overrides no <img> ===== */
  & > figure > img {
    display: block;
    width: 100% !important;     /* cresce até a largura do figure */
    height: auto !important;
    max-width: 100% !important; /* garante que não passe do figure */
    max-height: 90vh !important;/* ocupa até 90% da altura da janela */
    object-fit: contain;        /* mantém proporção */
    border-radius: 16px 16px 0 0;
  }

  /* ===== Overrides no <figcaption> ===== */
  & > figure > figcaption {
    width: 100%;
    max-width: 100%;
    box-sizing: border-box;
    border-radius: 0 0 16px 16px;
    padding: 10px 12px;
    overflow-wrap: anywhere;
  }
`;

const Fechar = styled(BotaoIcone)`
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 2; /* sempre por cima */
`;

export default function ModalZoom({ foto, aoFechar, aoAlternarFavorito }) {
  // trava o scroll do body enquanto aberto
  useEffect(() => {
    if (!foto) return;
    const y = window.scrollY;
    const s = document.body.style;
    const prev = { overflow: s.overflow, position: s.position, top: s.top, width: s.width };
    s.overflow = "hidden";
    s.position = "fixed";
    s.top = `-${y}px`;
    s.width = "100%";
    return () => {
      s.overflow = prev.overflow;
      s.position = prev.position;
      s.top = prev.top;
      s.width = prev.width;
      window.scrollTo(0, y);
    };
  }, [foto]);


  // 🔑 Fechar com ESC
  useEffect(() => {
    if (!foto) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        aoFechar();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [foto, aoFechar]);


  if (!foto) return null;

  const modal = (
    <Overlay
      role="dialog"
      aria-modal="true"
      aria-label={`Visualização de ${foto.titulo ?? "imagem"}`}
      onClick={aoFechar}
    >
        <Conteudo onClick={(e) => {
            // se clicou exatamente na imagem ou legenda, não fecha
            if (
              e.target.tagName.toLowerCase() === "img" ||
              e.target.tagName.toLowerCase() === "figcaption"
            ) {
              //se clicou fora, fecha
              e.stopPropagation();
            }
          }}
        >
        <Fechar onClick={aoFechar} aria-label="Fechar">
          <img src="/icones/fechar.png" alt="Fechar" />
        </Fechar>

        <Imagem
          foto={foto}
          expandida={true}
          aoAlternarFavorito={aoAlternarFavorito}
        />
      </Conteudo>
    </Overlay>
  );

  return createPortal(modal, document.body);
}
