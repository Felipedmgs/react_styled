import { styled } from "styled-components";
import { useMemo, useState } from "react";
import Titulo from "../Titulo";
import Tags from "./Tags";
import Populares from "./Populares";
import Imagem from "./Imagem";

const GaleriaContainer = styled.div`
  display: flex;
  gap: 24px;
`;
const SecaoFluida = styled.section`
  flex-grow: 1;
`;
const ImagensContainer = styled.section`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 24px;
`;

// helper já existente
const getTagFromFoto = (foto) => foto?.tagId ?? foto?.tagid ?? undefined;

// normaliza categoria da foto: número => Number; string-numérica => Number; senão => lowercase
const normalizeCat = (v) => {
  if (v == null) return null;
  const s = String(v).trim();
  if (/^-?\d+(\.\d+)?$/.test(s)) return Number(s);
  return s.toLowerCase();
};

export default function Galeria({ fotos = [], aoFotoSelecionada, aoAlternarFavorito }) {
  const [activeTagIds, setActiveTagIds] = useState(["all"]);

  const onToggleTag = (key) => {
    if (key === "all") { setActiveTagIds(["all"]); return; }
    const normalized = normalizeCat(key);
    setActiveTagIds((prev) =>
      prev.length === 1 && prev[0] === normalized ? ["all"] : [normalized]
    );
  };

  const fotosFiltradas = useMemo(() => {
    if (activeTagIds.includes("all")) return fotos;
    return fotos.filter((f) => {
      const catKey = normalizeCat(getTagFromFoto(f));
      return activeTagIds.includes(catKey);
    });
  }, [fotos, activeTagIds]);

  // Se quiser logar, use a prop correta:
  // console.log('fotos em Galeria:', fotos.length, fotos[0]);

  return (
    <>
      <Tags activeIds={activeTagIds} onToggle={onToggleTag} />
      <GaleriaContainer>
        <SecaoFluida>
          <Titulo>Navegue pela galeria ({fotosFiltradas.length})</Titulo>
          <ImagensContainer>
            {fotosFiltradas.map((foto) => (
              <Imagem
                key={foto.id}
                foto={foto}
                aoZoomSolicitado={aoFotoSelecionada}
                aoAlternarFavorito={aoAlternarFavorito}
              />
            ))}
          </ImagensContainer>
        </SecaoFluida>
        <Populares />
      </GaleriaContainer>
    </>
  );
}
