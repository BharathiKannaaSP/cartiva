export interface ProxyRoute {
  readonly name: string;
  readonly prefix: string;
  readonly target: string;
  readonly timeoutMs: number;
}
