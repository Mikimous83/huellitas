"""Forma de los datos que entran y salen de la API (validados con Pydantic)."""
import re
from datetime import date, timedelta
from typing import Annotated, Literal

from pydantic import AfterValidator, BaseModel, Field, ValidationInfo, field_validator

from config import FERIADOS, VISITA_DIAS, VISITA_HORAS

Especie = Literal["perro", "gato"]
EstadoMascota = Literal["disponible", "reservado", "adoptado"]
EstadoSolicitud = Literal["nueva", "en_revision", "aprobada", "rechazada"]

Nivel = Field(ge=1, le=5)


class Personalidad(BaseModel):
    energia: int = Nivel
    carino: int = Nivel
    independencia: int = Nivel


class Salud(BaseModel):
    vacunado: bool = False
    desparasitado: bool = False
    esterilizado: bool = False


class Convive(BaseModel):
    # True = se lleva bien · False = mejor no · None = aún no se ha probado
    ninos: bool | None = None
    perros: bool | None = None
    gatos: bool | None = None


class Portada(BaseModel):
    escala: float = 1
    origen: str = "100%"


class MascotaDatos(BaseModel):
    """Lo que se envía al crear o editar una mascota (todo menos el id)."""
    nombre: str = Field(min_length=2, max_length=40)
    especie: Especie
    sexo: Literal["Macho", "Hembra"]
    edad: str = Field(min_length=1, max_length=30)
    tamano: Literal["Pequeño", "Mediano", "Grande"]
    raza: str = Field(default="", max_length=40)
    peso: float | None = Field(default=None, gt=0, le=100)
    pelaje: Literal["corto", "largo"] | None = None
    descripcion: str = Field(min_length=10, max_length=200)
    historia: str = Field(default="", max_length=1500)
    notas: str = Field(default="", max_length=300)
    estado: EstadoMascota = "disponible"
    # 'apadrinamiento' = no se da en adopción (mayores, tratamientos largos), solo se apadrina
    modalidad: Literal["adopcion", "apadrinamiento"] = "adopcion"
    # 'comunidad' = la publicó un rescatista independiente (ver rutas/rescates.py)
    origen: Literal["refugio", "comunidad"] = "refugio"
    rescatista: str = Field(default="", max_length=80)
    imagen: str = Field(default="", max_length=300)
    recorte: str | None = None
    fondo: str | None = None
    portada: Portada | None = None
    personalidad: Personalidad = Personalidad(energia=3, carino=3, independencia=3)
    salud: Salud = Salud()
    convive: Convive = Convive()
    gustos: list[str] = Field(default_factory=list, max_length=6)

    @field_validator("gustos")
    @classmethod
    def limpiar_gustos(cls, gustos: list[str]) -> list[str]:
        return [g.strip()[:40] for g in gustos if g.strip()]


class Mascota(MascotaDatos):
    id: str


class SolicitudNueva(BaseModel):
    nombre: str = Field(min_length=3, max_length=80)
    correo: str = Field(max_length=120, pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
    telefono: str
    mascota: str = Field(max_length=40)
    vivienda: Literal["Casa con jardín", "Casa sin jardín", "Departamento"]
    motivo: str = Field(min_length=10, max_length=1000)
    canal: Literal["formulario", "whatsapp"] = "formulario"
    # Campo trampa: está oculto en el formulario, así que una persona lo deja
    # vacío; los robots de spam suelen llenarlo.
    sitio_web: str = ""

    @field_validator("nombre", "motivo")
    @classmethod
    def sin_espacios_extra(cls, texto: str) -> str:
        return " ".join(texto.split())

    @field_validator("telefono")
    @classmethod
    def celular_peru(cls, telefono: str) -> str:
        return _celular(telefono)


class SolicitudCambio(BaseModel):
    estado: EstadoSolicitud | None = None
    nota: str | None = Field(default=None, max_length=500)


class TestimonioDatos(BaseModel):
    persona: str = Field(min_length=3, max_length=60)
    mascota: str = Field(min_length=2, max_length=40)
    especie: Especie
    foto: str = Field(default="", max_length=300)
    texto: str = Field(min_length=10, max_length=400)
    estrellas: int = Field(default=5, ge=1, le=5)


class Testimonio(TestimonioDatos):
    id: str


class Login(BaseModel):
    password: str = Field(max_length=200)


# ----- Datos de contacto que se repiten en los formularios públicos -----

def _celular(telefono: str) -> str:
    digitos = re.sub(r"\s", "", telefono)
    if not re.fullmatch(r"9\d{8}", digitos):
        raise ValueError("Debe ser un celular de 9 dígitos que empiece con 9")
    return f"{digitos[:3]} {digitos[3:6]} {digitos[6:]}"


Correo = Annotated[str, Field(max_length=120, pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")]
Enlace = Annotated[str, Field(max_length=300, pattern=r"^(https?://\S+)?$")]
Celular = Annotated[str, AfterValidator(_celular)]
Hora = Annotated[str, Field(pattern=r"^([01]\d|2[0-3]):[0-5]\d$")]


# ----- Club Huellitas (aporte mensual y padrinos) -----

EstadoInscripcion = Literal["nueva", "contactado", "activa", "baja"]


class InscripcionNueva(BaseModel):
    nivel: str = Field(pattern=r"^[a-z]{3,20}$")
    monto: int = Field(ge=5, le=5000)
    nombre: str = Field(min_length=3, max_length=80)
    correo: Correo
    telefono: Celular
    mascota: str = Field(default="", max_length=40)       # solo si apadrina a una en concreto
    mensaje: str = Field(default="", max_length=500)
    sitio_web: str = ""                                    # campo trampa (ver SolicitudNueva)


class InscripcionCambio(BaseModel):
    estado: EstadoInscripcion | None = None
    nota: str | None = Field(default=None, max_length=500)


# ----- Perdidos y encontrados -----

EstadoReporte = Literal["pendiente", "publicado", "resuelto", "rechazado"]


class ReporteNuevo(BaseModel):
    tipo: Literal["perdido", "encontrado"]
    especie: Literal["perro", "gato", "otro"]
    nombre: str = Field(default="", max_length=40)        # si se sabe cómo se llama
    descripcion: str = Field(min_length=10, max_length=500)
    distrito: str = Field(min_length=2, max_length=60)
    fecha: date
    contacto_nombre: str = Field(min_length=2, max_length=60)
    contacto_telefono: Celular
    acepta_publicar: bool
    sitio_web: str = ""

    @field_validator("fecha")
    @classmethod
    def no_futura(cls, f: date) -> date:
        if f > date.today():
            raise ValueError("La fecha no puede ser futura")
        return f

    @field_validator("acepta_publicar")
    @classmethod
    def con_permiso(cls, acepta: bool) -> bool:
        if not acepta:
            raise ValueError("Necesitamos tu permiso para publicar el aviso con tu celular")
        return acepta


class ReporteCambio(BaseModel):
    estado: EstadoReporte


# ----- Actividades (ferias, campañas) -----


class EventoDatos(BaseModel):
    titulo: str = Field(min_length=3, max_length=80)
    tipo: Literal["feria", "esterilizacion", "vacunacion", "voluntariado", "charla", "otro"]
    fecha: date
    hora_inicio: Hora
    hora_fin: str = Field(default="", pattern=r"^(([01]\d|2[0-3]):[0-5]\d)?$")
    lugar: str = Field(min_length=3, max_length=100)
    distrito: str = Field(min_length=2, max_length=60)
    descripcion: str = Field(min_length=10, max_length=600)
    precio: str = Field(default="Gratis", max_length=40)
    enlace: Enlace = ""
    foto: str = Field(default="", max_length=300)


class Evento(EventoDatos):
    id: str


# ----- Tienda solidaria -----

class ProductoDatos(BaseModel):
    nombre: str = Field(min_length=2, max_length=60)
    descripcion: str = Field(default="", max_length=300)
    precio: float = Field(gt=0, le=1000)
    # Si tiene precio_anterior (mayor que el precio), la tienda lo muestra como oferta
    precio_anterior: float | None = Field(default=None, gt=0, le=1000)
    categoria: Literal["ropa", "accesorios", "hogar", "otros"]
    tallas: list[str] = Field(default_factory=list, max_length=8)
    disponible: bool = True
    destacado: bool = False                                # aparece en Inicio
    foto: str = Field(default="", max_length=300)

    @field_validator("precio_anterior")
    @classmethod
    def oferta_coherente(cls, anterior: float | None, info: ValidationInfo) -> float | None:
        precio = info.data.get("precio")
        if anterior is not None and precio is not None and anterior <= precio:
            raise ValueError("Debe ser mayor que el precio actual (o déjalo vacío si no está en oferta)")
        return anterior


class Producto(ProductoDatos):
    id: str


# ----- Aliados -----

class AliadoDatos(BaseModel):
    nombre: str = Field(min_length=2, max_length=60)
    descripcion: str = Field(default="", max_length=160)
    enlace: Enlace = ""
    foto: str = Field(default="", max_length=300)          # el logo


class Aliado(AliadoDatos):
    id: str


# ----- Visitas para conocer a una mascota -----

EstadoVisita = Literal["pendiente", "confirmada", "realizada", "cancelada"]


def dias_de_visita(hoy: date | None = None) -> list[date]:
    """Días en que se puede agendar: desde mañana, sin domingos ni feriados."""
    hoy = hoy or date.today()
    dias = (hoy + timedelta(days=n) for n in range(1, VISITA_DIAS + 1))
    return [d for d in dias if d.weekday() != 6 and d.strftime("%m-%d") not in FERIADOS]


class VisitaNueva(BaseModel):
    mascota: str = Field(max_length=40)
    fecha: date
    hora: str
    nombre: str = Field(min_length=3, max_length=80)
    correo: Correo
    telefono: Celular
    personas: int = Field(default=1, ge=1, le=6)
    mensaje: str = Field(default="", max_length=400)
    sitio_web: str = ""

    @field_validator("fecha")
    @classmethod
    def dia_valido(cls, f: date) -> date:
        if f.weekday() == 6:
            raise ValueError("Los domingos no hay visitas. Elige otro día")
        if f.strftime("%m-%d") in FERIADOS:
            raise ValueError("Ese día es feriado y el refugio no recibe visitas. Elige otro día")
        if f not in dias_de_visita():
            raise ValueError(f"Elige un día entre mañana y los próximos {VISITA_DIAS} días")
        return f

    @field_validator("hora")
    @classmethod
    def hora_valida(cls, h: str) -> str:
        if h not in VISITA_HORAS:
            raise ValueError("Elige uno de los horarios disponibles")
        return h


class VisitaCambio(BaseModel):
    estado: EstadoVisita | None = None
    nota: str | None = Field(default=None, max_length=500)


# ----- Rescates publicados por la comunidad -----

EstadoRescate = Literal["pendiente", "publicado", "rechazado"]


class RescateNuevo(BaseModel):
    """Llega como formulario (multipart) junto con la foto, por eso los campos van planos."""
    nombre: str = Field(min_length=2, max_length=40)
    especie: Especie
    sexo: Literal["Macho", "Hembra"]
    edad: str = Field(min_length=1, max_length=30)
    tamano: Literal["Pequeño", "Mediano", "Grande"]
    descripcion: str = Field(min_length=10, max_length=200)
    historia: str = Field(default="", max_length=1500)
    distrito: str = Field(min_length=2, max_length=60)
    vacunado: bool = False
    desparasitado: bool = False
    esterilizado: bool = False
    rescatista_nombre: str = Field(min_length=3, max_length=80)
    rescatista_telefono: Celular
    rescatista_correo: Correo
    acepta: bool
    sitio_web: str = ""

    @field_validator("acepta")
    @classmethod
    def con_compromiso(cls, acepta: bool) -> bool:
        if not acepta:
            raise ValueError("Debes aceptar el compromiso de rescatista para publicar")
        return acepta


class RescateCambio(BaseModel):
    estado: Literal["pendiente", "rechazado"] | None = None
    nota: str | None = Field(default=None, max_length=500)


# ----- Guías (blog) -----

CategoriaGuia = Literal["primeros-dias", "salud", "alimentacion", "comportamiento", "razas"]


class GuiaDatos(BaseModel):
    titulo: str = Field(min_length=5, max_length=100)
    resumen: str = Field(min_length=10, max_length=220)
    categoria: CategoriaGuia
    # Texto simple: párrafos separados por una línea en blanco,
    # "## " para subtítulos y "- " para listas
    contenido: str = Field(min_length=50, max_length=15000)
    autor: str = Field(default="Equipo Huellitas", max_length=60)
    fecha: date
    destacado: bool = False
    foto: str = Field(default="", max_length=300)


class Guia(GuiaDatos):
    id: str


# ----- Directorio de servicios y lugares pet friendly -----

TipoLugar = Literal["veterinaria", "emergencia", "petshop", "grooming", "guarderia", "adiestramiento",
                    "petfriendly"]


class LugarDatos(BaseModel):
    nombre: str = Field(min_length=2, max_length=60)
    tipo: TipoLugar
    distrito: str = Field(min_length=2, max_length=60)
    direccion: str = Field(min_length=5, max_length=120)
    telefono: str = Field(default="", max_length=20, pattern=r"^[\d\s+()-]*$")
    horario: str = Field(default="", max_length=80)
    descripcion: str = Field(default="", max_length=240)
    beneficio: str = Field(default="", max_length=80)      # descuento para socios del Club
    enlace: Enlace = ""
    foto: str = Field(default="", max_length=300)


class Lugar(LugarDatos):
    id: str


# ----- Boletín -----

Interes = Literal["adopciones", "actividades", "tienda", "guias"]


class Suscripcion(BaseModel):
    correo: Correo
    nombre: str = Field(default="", max_length=60)
    intereses: list[Interes] = Field(default_factory=lambda: ["adopciones", "actividades"], max_length=4)
    sitio_web: str = ""

    @field_validator("correo")
    @classmethod
    def minusculas(cls, correo: str) -> str:
        return correo.strip().lower()

    @field_validator("intereses")
    @classmethod
    def al_menos_uno(cls, intereses: list[str]) -> list[str]:
        if not intereses:
            raise ValueError("Elige al menos un tema")
        return list(dict.fromkeys(intereses))
