/*
  DATA.JS — tu plan de entrenamiento
  ==================================
  Esto es un volcado FIJO de la tabla que me pasaste en el PDF (Araya, Rodrigo — objetivo AFG).
  No hay carga de foto ni IA: esto es la "fuente de la verdad" de tu app.

  ¿Tenés que corregir algún valor porque lo leí mal de la tabla? Es solo texto, edita
  acá abajo con el mismo formato y listo — no hace falta tocar ningún otro archivo.

  FORMATO de cada ejercicio:
    { nombre: "...", semanas: ["4x20", "4x20", "4x20", "4x20"] }
                                 ^Semana1  ^Semana2  ^Semana3  ^Semana4

  Cómo se lee el string de series:
    "4x20"        -> 4 series de 20 reps cada una
    "4x8-8-5-5"   -> 4 series, reps 8, 8, 5 y 5 (una detrás de la otra)
    "3xhf"        -> 3 series "hasta el fallo"
*/

const PLAN = {
  apellido: "Araya",
  nombre: "Rodrigo",
  objetivo: "AFG",
  sesiones: 3,
  inicio: "2026-06-23",
  final: "2026-07-23",
  observaciones: "Iniciar con movilidad articular",

  dias: [
    {
      id: 1,
      titulo: "Día 1",
      foco: "Piernas y Hombros",
      categoriaIcono: "piernas",
      secciones: [
        {
          tipo: "Activación",
          modalidad: "Super series",
          descansoDefault: 45,
          ejercicios: [
            { nombre: "Bicho muerto con polea", categoriaIcono: "core", semanas: ["4x20", "4x20", "4x20", "4x20"] },
            { nombre: "Leñador ascendente arrodillado", categoriaIcono: "core", semanas: ["4x15", "4x15", "4x15", "4x15"] },
          ],
        },
        {
          tipo: "Núcleo de desarrollo",
          modalidad: "Convencional",
          descansoDefault: 90,
          ejercicios: [
            { nombre: "Sentadillas hack", categoriaIcono: "piernas", semanas: ["4x8-8-5-5", "4x8-8-5-5", "4x8-8-5-5", "4x8-8-5-5"] },
            { nombre: "Extensión de cuádriceps", categoriaIcono: "piernas", semanas: ["2x6-20-6", "2x6-20-6", "3x6-20-6", "3x6-20-6"] },
            { nombre: "Subidas al box c/mancuernas", categoriaIcono: "piernas", semanas: ["4x8", "4x8", "4x8", "4x8"] },
            { nombre: "Press de hombros c/máquina", categoriaIcono: "hombros", semanas: ["4x8-8-5-5", "4x8-8-5-5", "4x8-8-5-5", "4x8-8-5-5"] },
            { nombre: "Vuelos frontales c/polea", categoriaIcono: "hombros", semanas: ["4x10", "4x10", "4x10", "4x10"] },
            { nombre: "Remo al mentón c/polea", categoriaIcono: "hombros", semanas: ["4x12", "4x12", "4x12", "4x12"] },
          ],
        },
      ],
    },
    {
      id: 2,
      titulo: "Día 2",
      foco: "Espalda y Bíceps",
      categoriaIcono: "espalda",
      secciones: [
        {
          tipo: "Activación",
          modalidad: "Super series",
          descansoDefault: 45,
          ejercicios: [
            { nombre: "Posición de oso + elevación de cadera", categoriaIcono: "core", semanas: ["4x15", "4x15", "4x15", "4x15"] },
            { nombre: "Rectos inferiores", categoriaIcono: "core", semanas: ["4x30", "4x30", "4x30", "4x30"] },
          ],
        },
        {
          tipo: "Núcleo de desarrollo",
          modalidad: "Convencional",
          descansoDefault: 90,
          ejercicios: [
            { nombre: "Dominadas", categoriaIcono: "espalda", semanas: ["4xhf", "4xhf", "4xhf", "4xhf"] },
            { nombre: "Pull over c/polea", categoriaIcono: "espalda", semanas: ["2x6-20-6", "2x6-20-6", "3x6-20-6", "3x6-20-6"] },
            { nombre: "Remo alto monopolea", categoriaIcono: "espalda", semanas: ["4x8-8-5-5", "4x8-8-5-5", "4x8-8-5-5", "4x8-8-5-5"] },
            { nombre: "Curl c/barra", categoriaIcono: "biceps", semanas: ["4x6-12-12", "4x6-12-12", "4x6-12-12", "4x6-12-12"] },
            { nombre: "Curl scott", categoriaIcono: "biceps", semanas: ["4x8", "4x8", "4x8", "4x8"] },
            { nombre: "Curl c/TRX", categoriaIcono: "biceps", semanas: ["4x12", "4x12", "4x12", "4x12"] },
          ],
        },
      ],
    },
    {
      id: 3,
      titulo: "Día 3",
      foco: "Pecho y Tríceps",
      categoriaIcono: "pecho",
      secciones: [
        {
          tipo: "Activación",
          modalidad: "Super series",
          descansoDefault: 45,
          ejercicios: [
            { nombre: "Back extension desde plancha", categoriaIcono: "core", semanas: ["4x12", "4x12", "4x12", "4x12"] },
            { nombre: "Rotación de torso con polea", categoriaIcono: "core", semanas: ["4x15", "4x15", "4x15", "4x15"] },
          ],
        },
        {
          tipo: "Núcleo de desarrollo",
          modalidad: "Convencional",
          descansoDefault: 90,
          ejercicios: [
            { nombre: "Press inclinado", categoriaIcono: "pecho", semanas: ["4x6", "4x6", "4x6", "4x6"] },
            { nombre: "Press plano", categoriaIcono: "pecho", semanas: ["4x5-5-8-8", "4x5-5-8-8", "4x5-5-8-8", "4x5-5-8-8"] },
            { nombre: "Mariposa", categoriaIcono: "pecho", semanas: ["4x12", "4x12", "4x12", "4x12"] },
            { nombre: "Fondos en paralelas", categoriaIcono: "triceps", semanas: ["4x6-12-12", "4x6-12-12", "4x6-12-12", "4x6-12-12"] },
            { nombre: "Press francés en polea", categoriaIcono: "triceps", semanas: ["4x8", "4x8", "4x8", "4x8"] },
            { nombre: "Flexiones cerradas", categoriaIcono: "triceps", semanas: ["3xhf", "3xhf", "3xhf", "3xhf"] },
          ],
        },
      ],
    },
  ],
};
