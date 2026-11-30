Wdrożyłem rozwiązanie dla zadania „Hero → Section 2: gradientowe przejście w tło i dynamiczny odblask pod boxami (opus-5-5)”:

### Co zostało naprawione i dodane

1. **Dekoracyjny element wygaszający dół Hero** (`src/components/Hero.tsx`)

   - Dodano pusty, czysto dekoracyjny element `<div className="hero-section-blend" aria-hidden="true" />` umieszczony bezpośrednio po `<HeroDotField areaRef={sectionRef} />` i przed `<div className="container hero-grid">`.

   - Zachowano kolejność istniejących dzieci w drzewie DOM sekcji `#hero`, dzięki czemu `canvas.hero-dot-field` pozostaje `firstElementChild`, a nowy element maluje się nad tłem kropek/poświaty i pod główną zawartością Hero.
