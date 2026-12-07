T004: Podpięcie CTA i usunięcie wszystkich mailto

Wprowadzone zmiany:
- App.tsx: owinąłem całą zawartość w ContactModalProvider (LandingPage / LegalPage + CookieConsentBanner), aby modal był dostępny globalnie.
- constants/navigation.ts: usunięto stałą CONTACT_MAILTO (zachowano CONTACT_EMAIL).
- components/FinalCta.tsx: zamiana linków mailto na przyciski otwierające modal: "Book a live demo" → openContact('live-demo'), "Contact us" → openContact('general'); usunięto import CONTACT_MAILTO.
- components/Pricing.tsx: cienkie podpięcie modala bez nowej logiki — rozszerzono PricingCta o href? / contactTopic?; Enterprise CTA teraz contactTopic: 'enterprise'; render cta jako <button> gdy contactTopic ustawiony (z aria-haspopup="dialog" i aria-describedby), pozostawiając <a> dla pozostałych CTA; panel "Company-wide automations": przycisk otwierający openContact('company-automation'); usunięto stałą COMPANY_AUTOMATION_MAILTO; import useContactModal.
- pages/LegalPage.tsx: renderWithContactLink zwraca przycisk <button class="legal-mail-link" aria-haspopup="dialog"> z adresem LEGAL_CONTACT_EMAIL i onclick → openContact('legal'); dodano użycie useContactModal w LegalPage.

Weryfikacja:
- grep -rn "mailto:" src → brak wyników.
- Zmiany ograniczone do plików wskazanych w zadaniu.
