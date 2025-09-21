# LnX Bot

Bot Discord para geração e tickets.

## Instalação

1. Clone o repositório:
```bash
git clone https://github.com/seu-usuario/lnx.git
cd lnx
```

2. Instale as dependências:
```bash
npm install
```

3. Configure o arquivo `config.json`:
```json
{
    "ticketChannelId": "ID_DO_CANAL_TICKET",
    "adminChannelId": "ID_DO_CANAL_ADMIN",
    "ticketPrefix": "@ticket"
}
```

4. Crie um arquivo `.env` com seu token:
```env
TOKEN=seu token
```

5. Execute o bot:
```bash
node index.js
```

## Configuração

- `ticketChannelId`: ID do canal para tickets
- `adminChannelId`: ID do canal administrativo  
- `ticketPrefix`: Prefixo para comandos de ticket

## Licença

MIT
