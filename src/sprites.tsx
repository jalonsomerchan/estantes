const names =
  "Manzana,Plátanos,Pera,Uvas,Fresa,Naranja,Piña,Sandía,Melocotón,Cerezas,Zanahoria,Brócoli,Berenjena,Maíz,Aguacate,Pimiento,Leche,Kétchup,Aceite,Refresco,Zumo,Mermelada,Miel,Atún,Cereales,Café,Galletas,Guisantes,Yogur,Batido,Cola,Mostaza,Dónut,Chocolate,Magdalena,Cruasán,Pretzel,Barra de pan,Queso,Palomitas,Piruleta,Helado,Macaron,Tarta,Galleta,Hamburguesa,Taco,Patatas,Tetera,Taza,Agua,Pasta,Caramelos,Cereales de chocolate,Sopa,Zumo de manzana,Confitura,Harina,Crema de cacahuete,Caramelo,Gaseosa,Té,Sal,Mantequilla".split(
    ",",
  );
export function Product({ id }: { id: number }) {
  return (
    <img draggable={false} src={"/items/" + id + ".webp"} alt={names[id]} />
  );
}
