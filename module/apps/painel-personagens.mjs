import { MODULO, estadoPainel, opcao, salvarEstadoPainel } from "../config.mjs";
import { periciasTreinadas, recurso } from "../logica.mjs";
import { PainelFlutuante, barra } from "./painel.mjs";

const MAX_CONDICOES = 6;

/* Todos os personagens de jogadores, conectados ou não. */
function personagensDeJogadores() {
	return game.actors
		.filter((a) => a.type === "character" && a.hasPlayerOwner)
		.sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
}

/* Personagens que o mestre fixou na Expedição. */
function fixos() {
	return new Set(opcao("personagensFixos") ?? []);
}

/* O jogador do personagem está conectado agora. Vale quem o tem atribuído; sem ninguém atribuído, qualquer dono. */
function jogadorConectado(actor) {
	const jogadores = game.users.filter((u) => !u.isGM);
	const atribuidos = jogadores.filter((u) => u.character?.id === actor.id);
	const donos = atribuidos.length ? atribuidos : jogadores.filter((u) => actor.testUserPermission(u, "OWNER"));
	return donos.some((u) => u.active);
}

/* Personagens de jogadores conectados, mais os fixados pelo mestre, que este usuário pode observar. */
export function personagensVisiveis() {
	const fixados = fixos();
	return personagensDeJogadores().filter(
		(a) => (fixados.has(a.id) || jogadorConectado(a)) && a.testUserPermission(game.user, "OBSERVER")
	);
}

function jogadorDe(actor) {
	return game.users.find((u) => !u.isGM && u.character?.id === actor.id)?.name
		?? game.users.find((u) => !u.isGM && actor.testUserPermission(u, "OWNER"))?.name
		?? "";
}

export class PainelPersonagensApp extends PainelFlutuante {
	static CHAVE = "personagens";

	static instancia = null;

	static deveExibir() {
		if (!opcao("painelPersonagens")) return false;
		if (!game.user.isGM && !opcao("personagensJogadores")) return false;
		return personagensVisiveis().length > 0;
	}

	static DEFAULT_OPTIONS = {
		classes: ["gl-painel-personagens"],
		actions: {
			abrirFicha: PainelPersonagensApp.#abrirFicha,
			focar: PainelPersonagensApp.#focar,
			escolher: PainelPersonagensApp.#escolher,
			detalhar: PainelPersonagensApp.#detalhar
		}
	};

	static PARTS = {
		corpo: { template: `modules/${MODULO}/templates/painel-personagens.hbs`, scrollable: [".gl-painel-lista"] }
	};

	/* Detalhado, cada personagem mostra as perícias treinadas. Fica salvo por usuário. */
	get detalhado() {
		return !!estadoPainel(this.constructor.CHAVE).detalhado;
	}

	posicaoPadrao() {
		const nav = document.getElementById("scene-navigation")?.getBoundingClientRect();
		if (!nav?.width) return super.posicaoPadrao();
		return { left: Math.round(nav.left), top: Math.round(Math.min(nav.bottom + 12, 160)) };
	}

	async _prepareContext() {
		const detalhado = this.detalhado;
		const combate = game.combats?.viewed ?? game.combat;
		const daVez = combate?.started ? combate.combatant?.actor?.id : null;
		const personagens = personagensVisiveis().map((actor) => {
			const atributos = actor.system?.attributes ?? {};
			const pv = recurso(atributos.pv);
			const condicoes = (actor.temporaryEffects ?? []).filter((e) => e.img).map((e) => ({ nome: e.name, img: e.img }));
			return {
				id: actor.id,
				nome: actor.name,
				img: actor.img,
				jogador: jogadorDe(actor),
				daVez: actor.id === daVez,
				ausente: !jogadorConectado(actor),
				caido: pv?.faixa === "caido",
				defesa: atributos.defesa?.value ?? null,
				barras: [barra("pv", "PV", pv), barra("pm", "PM", recurso(atributos.pm))].filter(Boolean),
				condicoes: condicoes.slice(0, MAX_CONDICOES),
				maisCondicoes: Math.max(0, condicoes.length - MAX_CONDICOES),
				pericias: detalhado ? periciasTreinadas(actor.system?.pericias) : []
			};
		});
		return { recolhido: this.recolhido, minimizado: this.minimizado, detalhado, mestre: game.user.isGM, personagens };
	}

	#ator(alvo) {
		return game.actors.get(alvo.closest("[data-actor]")?.dataset.actor);
	}

	static #abrirFicha(event, alvo) {
		this.#ator(alvo)?.sheet.render(true);
	}

	/* Centraliza no token do personagem na cena atual, se houver. */
	static #focar(event, alvo) {
		const actor = this.#ator(alvo);
		const token = actor?.getActiveTokens(true)[0];
		if (!token) return actor?.sheet.render(true);
		if (token.isOwner) token.control({ releaseOthers: true });
		canvas.animatePan({ x: token.center.x, y: token.center.y });
	}

	/* O mestre escolhe quem aparece mesmo sem o jogador conectado (quem não consegue abrir o Foundry). */
	static async #escolher() {
		if (!game.user.isGM) return;
		const fixados = fixos();
		const esc = foundry.utils.escapeHTML;
		const linhas = personagensDeJogadores().map((a) => {
			const conectado = jogadorConectado(a);
			const jogador = jogadorDe(a);
			return `<label class="gl-escolha">
				<input type="checkbox" name="${a.id}" ${fixados.has(a.id) ? "checked" : ""}>
				<img src="${esc(a.img)}" alt="">
				<span>${esc(a.name)}${jogador ? ` <em>${esc(jogador)}</em>` : ""}</span>
				<i class="fa-solid fa-circle ${conectado ? "on" : "off"}" data-tooltip="${conectado ? "Conectado" : "Desconectado"}"></i>
			</label>`;
		});
		const escolha = await foundry.applications.api.DialogV2.prompt({
			window: { title: "Expedição: fixar personagens", icon: "fa-solid fa-thumbtack" },
			classes: ["galrasia", "gl-dialogo-escolha"],
			content: `<p>Os personagens marcados aparecem na Expedição mesmo com o jogador desconectado. Quem está conectado aparece sempre.</p>
				<div class="gl-escolhas">${linhas.join("")}</div>`,
			ok: {
				label: "Salvar",
				icon: "fa-solid fa-check",
				callback: (event, botao) => [...botao.form.querySelectorAll("input[type=checkbox]:checked")].map((c) => c.name)
			},
			rejectClose: false
		});
		if (escolha) await game.settings.set(MODULO, "personagensFixos", escolha);
	}

	static async #detalhar() {
		await salvarEstadoPainel(this.constructor.CHAVE, { detalhado: !this.detalhado });
		this.render();
	}
}
