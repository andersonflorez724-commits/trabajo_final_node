'use strict';

class PerfilSocial {
  #usuarioId;
  #redSocialId;
  #urlPerfil;
  #redSocialNombre;
  #usuarioNombre;

  constructor({ usuarioId, redSocialId, urlPerfil, redSocialNombre = null, usuarioNombre = null }) {
    this.#usuarioId = Number(usuarioId);
    this.#redSocialId = Number(redSocialId);
    this.#urlPerfil = String(urlPerfil || '').trim();
    this.#redSocialNombre = redSocialNombre;
    this.#usuarioNombre = usuarioNombre;
  }

  get usuarioId() {
    return this.#usuarioId;
  }

  get redSocialId() {
    return this.#redSocialId;
  }

  get urlPerfil() {
    return this.#urlPerfil;
  }

  toJSON() {
    return {
      usuarioId: this.#usuarioId,
      redSocialId: this.#redSocialId,
      redSocial: this.#redSocialNombre,
      usuario: this.#usuarioNombre,
      urlPerfil: this.#urlPerfil
    };
  }

  static fromRow(row) {
    if (!row) return null;
    return new PerfilSocial({
      usuarioId: row.usuario_id,
      redSocialId: row.red_social_id,
      urlPerfil: row.url_perfil,
      redSocialNombre: row.red_social_nombre || row.nombre_red || null,
      usuarioNombre: row.usuario_nombre || null
    });
  }
}

module.exports = { PerfilSocial };
