import {styled} from 'styled-components';
import { memo } from 'react';

const Wrapper = styled.footer`
  margin-top: 32px;
  padding: 24px 16px;
  border-top: 1px solid rgba(255,255,255,0.08);
  background: rgba(4, 24, 51, 0.4); /* leve overlay para destacar do conteúdo */
  backdrop-filter: blur(2px);
  color: #EAEAEA;
`;

const Container = styled.div`
  max-width: 1440px;
  margin: 0 auto;
  width: 100%;
  display: grid;
  grid-template-columns: 1fr auto auto;
  gap: 16px;
  align-items: center;

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
    justify-items: start;
    row-gap: 12px;
  }
`;

const BrandArea = styled.div`
  display: grid;
  gap: 4px;

  strong {
    font-weight: 600;
    letter-spacing: 0.3px;
  }

  span {
    font-size: 0.875rem;
    opacity: 0.85;
  }
`;

const Nav = styled.nav`
  display: flex;
  gap: 16px;
  flex-wrap: wrap;

  a {
    font-size: 0.95rem;
    color: #EAEAEA;
    text-decoration: none;
    opacity: 0.9;
    transition: opacity .2s ease, transform .2s ease;
  }

  a:hover {
    opacity: 1;
    transform: translateY(-1px);
  }
`;

const Social = styled.div`
  display: flex;
  gap: 12px;
  align-items: center;

  a {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    border-radius: 999px;
    background: rgba(255,255,255,0.06);
    color: #EAEAEA;
    text-decoration: none;
    transition: transform .2s ease, background .2s ease;
  }

  a:hover {
    background: rgba(255,255,255,0.12);
    transform: translateY(-1px);
  }
`;

const BackToTop = styled.button`
  margin-left: 8px;
  height: 36px;
  padding: 0 14px;
  border-radius: 999px;
  border: 1px solid rgba(255,255,255,0.14);
  background: transparent;
  color: #EAEAEA;
  cursor: pointer;
  transition: background .2s ease, transform .2s ease;
  white-space: nowrap;

  &:hover {
    background: rgba(255,255,255,0.08);
    transform: translateY(-1px);
  }
`;

/**
 * Rodape
 * - Mostra nome do app, ano e versão (opcional)
 * - Links de navegação úteis
 * - Redes sociais + botão "voltar ao topo"
 *
 * Props:
 * - appName?: string
 * - version?: string
 * - links?: Array<{ label: string; href: string }>
 * - socials?: Array<{ label: string; href: string; icon?: ReactNode }>
 * - onBackToTop?: () => void
 */
function Rodape({
  appName = "SpaceGallery",
  version,
  links = [
    { label: "Início", href: "#" },
    { label: "Favoritas", href: "#favoritas" },
    { label: "Sobre", href: "#sobre" },
    { label: "Contato", href: "#contato" },
  ],
  socials = [
    // Exemplo com emoji (sem dependências). Se usar react-icons, substitua o span pelo ícone.
    { label: "GitHub", href: "https://github.com/", icon: <span>🐙</span> },
    { label: "Instagram", href: "https://instagram.com/", icon: <span>📸</span> },
    { label: "LinkedIn", href: "https://linkedin.com/", icon: <span>💼</span> },
  ],
  onBackToTop,
}) {
  const year = new Date().getFullYear();

  const handleBackToTop = () => {
    if (typeof onBackToTop === "function") {
      onBackToTop();
      return;
    }
    // fallback suave
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <Wrapper aria-label="Rodapé do site">
      <Container>
        <BrandArea>
          <strong>{appName}{version ? ` • v${version}` : ""}</strong>
          <span>© {year} — Galeria de fotos do espaço</span>
        </BrandArea>

        <Nav aria-label="Navegação de rodapé">
          {links.map((l) => (
            <a key={l.href + l.label} href={l.href}>
              {l.label}
            </a>
          ))}
        </Nav>

        <Social aria-label="Redes sociais e ações">
          {socials.map((s) => (
            <a
              key={s.href + s.label}
              href={s.href}
              aria-label={s.label}
              target="_blank"
              rel="noreferrer"
              title={s.label}
            >
              {s.icon ?? <span>{s.label[0]}</span>}
            </a>
          ))}
          <BackToTop type="button" onClick={handleBackToTop} aria-label="Voltar ao topo">
            {/* Se usar react-icons: <FiArrowUp size={16} /> */}
            ↑ Topo
          </BackToTop>
        </Social>
      </Container>
    </Wrapper>
  );
}

export default memo(Rodape);