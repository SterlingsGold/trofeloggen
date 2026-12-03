# Trofeloggen 🦌

En Windows-app for å holde oversikt over dyrene du har skutt i **theHunter: Call of the Wild**.

- Registrer art, reservat, trofé-rating, medalje (Bronse / Sølv / Gull / Diamant / Great One), vekt og pels-/fjærfarge
- Se med en gang hvordan et nytt dyr står seg mot tidligere dyr av samme art
- Bla, søk og filtrer i hele trofésamlingen, og se statistikk per art
- Backup til `.json` og eksport til Excel (`.csv`)
- Oppdaterer seg selv fra GitHub Releases

## Installer

Last ned `Trofeloggen-Setup-x.y.z.exe` fra [Releases](../../releases/latest) og kjør den.
Windows SmartScreen kan advare fordi appen ikke er kodesignert – velg **Mer info → Kjør likevel**.

Trofeene lagres lokalt i `%APPDATA%\Trofeloggen\trofeer.json` og beholdes når appen oppdateres.

## Utvikling

```bash
npm install
npm start        # kjør appen lokalt
npm run dist     # bygg installer i dist/ (krever Windows, eller Wine på Linux/macOS)
```

## Publisere en ny versjon

Øk `version` i `package.json` (f.eks. `1.1.0` → `1.2.0`) og commit/push til `main`.
Workflowen **Bygg og publiser** starter da automatisk (den kan også startes manuelt under **Actions**).

GitHub bygger installeren og legger den ut som en ny release. Neste gang noen starter appen,
får de spørsmål om å laste ned oppdateringen.

> Versjonsnummeret **må** økes for hver release – appen oppdaterer bare til en høyere versjon.

---

*Uoffisiell fan-app. Ikke tilknyttet Expansive Worlds eller THQ Nordic.*
