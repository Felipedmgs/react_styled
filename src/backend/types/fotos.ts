export type Foto = {
  id: number;
  titulo: string | null;
  descricao: string | null;
  favorita: boolean;
  createdAt: Date | null;
  updatedAt: Date | null;
};

export type FotoRow = {
  ID: number;
  TITULO: string | null;
  DESCRICAO: string | null;
  FAVORITA: 'S' | 'N';
  CREATED_AT: Date | null;
  UPDATED_AT: Date | null;
};

export type ImagemRow = {
  CONTENT_TYPE: string;
  FILENAME: string | null;
  BYTES: Buffer;
  BYTES_SHA256: string | null;
  UPDATED_AT: Date | null;
};
