export interface Mapping {
  pipedriveKey: string;
  inputKey: string;
}

export type InputData = Record<string, unknown>;

export interface PipedriveEmail {
  value: string;
  primary?: boolean;
  label?: string;
}

export interface PipedrivePhone {
  value: string;
  primary?: boolean;
  label?: string;
}

export interface PipedrivePerson {
  id: number;
  name: string;
  email?: PipedriveEmail[];
  phone?: PipedrivePhone[];
  emails?: PipedriveEmail[];
  phones?: PipedrivePhone[];
  org_id?: number;
  [key: string]: unknown;
}

export interface PipedriveResponse<T> {
  success: boolean;
  data: T;
  error?: string;
  errorCode?: number;
  additional_data?: Record<string, unknown>;
}
