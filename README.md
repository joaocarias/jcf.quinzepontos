** JCF Quinze Pontos **


## Configuração

Toda a configuração do Docker Compose fica no arquivo `.env`, na raiz. Copie o `.env.example`,
preencha os segredos (`DB_PASSWORD`, `JWT_SECRET`, `ADMIN_*`) e suba com:

```
docker compose up --build -d
```

As portas são publicadas em `BIND_ADDRESS` (padrão `127.0.0.1`, só a própria máquina). Antes de
expor o sistema em um servidor, use `APP_ENVIRONMENT=Production`, HTTPS e senhas novas.

Para rodar a API ou o worker fora do Docker, informe os segredos com `dotnet user-secrets`
(`ConnectionStrings:DefaultConnection` e, na API, `Jwt:Secret`).
