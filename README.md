<!-- markdownlint-disable MD001 MD013 MD033 MD041 MD060 -->

<div align="center">

<img src="./public/logos/anclora-private-estates.png" alt="Anclora Private Estates" width="132" />

# Anclora Private Estates

### Bienes raíces de lujo en Mallorca

Marca ultra premium de real estate: exclusividad elevada a obra de arte, con presentación editorial de propiedades y experiencia multi-idioma.

**Español** · [Català](./README.ca.md) · [Deutsch](./README.de.md) · [English](./README.en.md) · [Svenska](./README.sv.md) · [Français](./README.fr.md) · [Italiano](./README.it.md) · [Dansk](./README.da.md) · [Nederlands](./README.nl.md) · [Norsk](./README.no.md) · [Português](./README.pt.md)

<br />

![Anclora](https://img.shields.io/badge/Anclora-ecosystem-111827)
![Categoría](https://img.shields.io/badge/categoría-Ultra%20Premium-D4AF37)
![Idiomas](https://img.shields.io/badge/idiomas%20producto-11-047857)

</div>

---

> [!IMPORTANT]
> Repositorio interno del ecosistema Anclora. No publicar detalles operativos, credenciales, datos reales de clientes ni lógica sensible fuera de canales autorizados.

## Qué es

Anclora Private Estates es la marca ultra premium de bienes raíces de lujo del ecosistema Anclora, centrada en Mallorca. Presenta propiedades exclusivas con una identidad visual oro/navy y tipografía editorial (Cardo + Inter + Fraunces).

## Categoría en el ecosistema

| Campo | Valor |
|---|---|
| Categoría | Ultra Premium |
| Acento de marca | `#D4AF37` |
| Tipografía | Cardo + Inter + Fraunces |
| Repositorio canónico | `anclora-private-estates` |

## Funcionalidades principales

- Presentación editorial de propiedades de lujo
- Animaciones de scroll e interacción (GSAP)
- Sistema de componentes accesible (Radix UI)
- Formularios validados (React Hook Form + Zod)
- Soporte multi-idioma (11 idiomas en producción)
- Visita virtual exterior (`/visita-virtual`): Recorrido 01 (`P01`–`P03`, 10 vistas) con diseño de viewport único y copias de assets en `public/virtual-tour/` cuyo origen canónico de masters `.blend`, renders y guías reside en `anclora-private-estates-3D`

## Stack tecnológico

| Área | Tecnología |
|---|---|
| Framework | Vite, React, TypeScript |
| Animación | GSAP |
| UI | Radix UI |
| Formularios | React Hook Form, Zod |
| Tipografía | Cardo, Inter, Fraunces |

## Arranque local

```bash
npm install
npm run dev
```

## Idiomas soportados

El producto en producción soporta 11 idiomas: Español (predeterminado), Català, Deutsch, English, Svenska, Français, Italiano, Dansk, Nederlands, Norsk, Português (`ULTRA_PREMIUM_LOCALES`, `src/lib/ancloraLanguageToggle.ts`). Esta documentación se mantiene en los 11 idiomas del producto.

## Documentación y gobernanza

- Contratos de marca y gobernanza: [`docs/standards/`](./docs/standards/)
- Bóveda Anclora (fuente de verdad): `contracts/` y `docs/governance/`

---

<div align="center">

### Anclora Group

Uso interno.

</div>
