> **⚠ REVISÃO PENDENTE — leia isto antes de mexer em `main`.**
> Existe a branch **`revisao/leitor-canonico`** com alterações prontas, ainda
> **não aprovadas** e **fora do ar** (o deploy só dispara em push para `main`).
> Se você é a primeira conversa do dia neste repo — pessoa ou IA — faça:
>
> 1. `git fetch origin && git checkout revisao/leitor-canonico`
> 2. `npm ci` (dependências novas) e `astro dev --background` → http://localhost:4321
> 3. Leia **`REVISAO.md`** na raiz: o que mudou, o que já foi verificado, o que
>    fica a seu critério e como aprovar.
> 4. Analise, e só então aprove (merge → vai ao ar). Se algo estiver errado,
>    não faça merge: reporte.
>
> Depois do merge, apague `REVISAO.md` e este aviso.

## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)
