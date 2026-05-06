/** Resposta de login / refresh alinhada ao backend Judify. */
export type UserPublic = {
  id: string;
  username?: string | null;
  email: string;
  image?: string | null;
};

export type LoginResponse = {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  user: UserPublic;
};

export type RefreshResponse = {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  refresh_token_expired?: boolean;
};

export type Tarefa = {
  id: string;
  titulo: string;
  descricao?: string | null;
  data_entrega: string;
  created_at?: string;
  updated_at?: string;
};

export type TarefasResponse = {
  tarefas: Tarefa[];
};

export type TarefaResponse = {
  tarefa: Tarefa;
};
