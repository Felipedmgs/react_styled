import tags from "./tags.json";
import { styled } from "styled-components";

const TagsContainer = styled.section`
  display: flex;
  align-items: center;
  gap: 64px;
  margin-top: 56px;
`;

const TagTitulo = styled.h3`
  color: #d9d9d9;
  font-size: 24px;
  margin: 0;
`;

const Row = styled.div`
  display: flex;
  gap: 24px;
  justify-content: end;
  flex-wrap: wrap;
`;

// usamos prop "transient" $active para não vazar para o DOM
const Chip = styled.button`
  font-size: 24px;
  color: #ffffff;
  background: ${({ $active }) => ($active ? "#3a3a94" : "rgba(217,217,217,.3)")};
  border-radius: 10px;
  cursor: pointer;
  transition: background-color .2s ease, transform .06s ease, border-color .2s ease;
  padding: 8px 12px;
  box-sizing: border-box;
  border: 2px solid transparent;

  &:hover { border-color: #C98CF1; transform: translateY(-1px); }
  &:focus-visible { border-color: #C98CF1; }
`;

// Se o título for "todas"/"all", SEMPRE retorna "all", mesmo que a chave seja 0.
// Senão: se for número (ex.: "2"), retorna Number(2); caso contrário, string lowercase.
const getTagKey = (t) => {
  const label = String(t?.titulo ?? "").trim().toLowerCase();
  const raw = t?.tagId ?? t?.tagid ?? t?.id ?? "";

  if (label === "todas" || label === "all") return "all";

  const rawStr = String(raw).trim();
  if (/^-?\d+(\.\d+)?$/.test(rawStr)) return Number(rawStr); // número puro
  return rawStr.toLowerCase(); // string id
};

// 2) isActive: considera "all" como ativo
const isActive = (key, active) => {
  if (!active) return false;
  if (key === "all") return active.includes("all");
  return active.includes(key);
};


export default function Tags({ activeIds = ["all"], onToggle, multiSelect = false }) {
  const data = tags;

// 3) handleClick: normaliza clique em "todas" OU chave vazia para "all"
const handleClick = (key) => {
  if (!onToggle) return;
  if (key === "all") { onToggle("all"); return; }
  onToggle(key); // passa número ou string já normalizado
};

  return (
    <TagsContainer>
      <TagTitulo>Busque por tags:</TagTitulo>
      <Row role="group" aria-label="Filtros por tags">
        {data.map((tag) => {
          const key = getTagKey(tag);
          const active = isActive(key, activeIds);
          return (
            <Chip
              key={key || tag.titulo}
              type="button"
              $active={active}
              aria-pressed={active}
              title={multiSelect ? "Clique para (des)selecionar" : "Clique para selecionar"}
              onClick={() => handleClick(key)}
            >
              {tag.titulo}
            </Chip>
          );
        })}
      </Row>
    </TagsContainer>
  );
}
