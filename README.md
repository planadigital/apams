# A pams · prototip web

Prototip estàtic (HTML, CSS i JS, sense build) del nou web d'A pams, Granollers.

- Es desplega tal qual a Cloudflare Pages: sense framework, sense comanda de build i amb directori de sortida `/`.
- El formulari de contacte i el qüestionari «Quin servei em va bé?» **no envien res** (és un prototip).
- La reserva d'hora s'incrusta des de Nuclisoftware a `reservar.html`.
- El prototip porta `noindex` perquè Google no l'indexi. Per publicar el web definitiu, cal regenerar-lo amb `--produccio`.
