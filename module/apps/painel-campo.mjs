import { MODULO, estadoPainel, opcao, salvarEstadoPainel } from "../config.mjs";
import { recuperacaoDescanso } from "../logica.mjs";
import { PainelFlutuante } from "./painel.mjs";
import { personagensVisiveis } from "./painel-personagens.mjs";

const LARGURA = 340;
const SOCKET = `module.${MODULO}`;

/* Nível do personagem na ficha do T20; sem o campo, soma os níveis das classes. */
function nivelDe(actor) {
	const direto = Number(actor.system?.attributes?.nivel?.value);
	if (direto > 0) return direto;
	const classes = actor.items?.filter((i) => i.type === "classe") ?? [];
	return classes.reduce((soma, c) => soma + (Number(c.system?.niveis) || 0), 0);
}

/* As regras do campo: cada uma é uma seção que mostra só o resumo até ser aberta. */
const REGRAS = [
	{
		id: "descanso",
		icone: "fa-bed",
		titulo: "Descanso",
		resumo: "+1 PV e +1 PM por nível",
		texto: "A recuperação por descanso aumenta em <strong>+1 PV e +1 PM por nível</strong>. Em condições normais, recupera-se 2 PV e 2 PM por nível a cada noite."
	},
	{
		id: "cura",
		icone: "fa-hand-holding-medical",
		titulo: "Cura mágica",
		resumo: "PV recuperados ×2",
		texto: "Efeitos mágicos de cura recuperam <strong>o dobro</strong> de pontos de vida."
	},
	{
		id: "doencas",
		icone: "fa-virus",
		titulo: "Doenças e venenos",
		resumo: "+5 em Fortitude",
		texto: "<strong>+5</strong> em Fortitude contra doenças e venenos, normais ou mágicos. Doenças de fora da ilha param de atuar, mas voltam se o doente sair antes do tempo normal de cura. Doenças de maldição (como licantropia) ainda funcionam, mas são mais fáceis de curar e podem ser revertidas, mesmo quando isso não seria possível."
	},
	{
		id: "negativa",
		icone: "fa-skull",
		titulo: "Energia negativa",
		resumo: "Misticismo CD 20 + PM",
		texto: "Magias que canalizam energia negativa exigem um teste de <strong>Misticismo (CD 20 + custo em PM)</strong>. Na falha, a magia não tem efeito, mas os PM são gastos. No sucesso, todos os efeitos variáveis ficam no mínimo."
	},
	{
		id: "mortos",
		icone: "fa-ghost",
		titulo: "Mortos-vivos",
		resumo: "sem cura acelerada",
		texto: "Mortos-vivos perdem qualquer cura acelerada e não recuperam PV por dano de trevas (mas continuam imunes a ele)."
	}
];

/* Seções abertas quando o usuário ainda não mexeu em nenhuma: só a tabela de descanso. */
const ABERTAS_PADRAO = { tabela: true };

/**
 * O Campo de Energia Positiva de Galrasia (Atlas de Arton, p. 352), a regra sempre ativa na ilha,
 * num painel da vigília: arrasta, recolhe e minimiza num ícone como a Expedição e as Ameaças.
 * Começa minimizado. A tabela de descanso mostra quanto cada personagem recupera por noite.
 */
export class PainelCampoApp extends PainelFlutuante {
	static CHAVE = "campo";

	static instancia = null;

	static deveExibir() {
		return !!opcao("painelCampo");
	}

	static DEFAULT_OPTIONS = {
		classes: ["gl-painel-campo"],
		actions: {
			mostrarTodos: PainelCampoApp.#mostrarTodos,
			recolherTudo: PainelCampoApp.#recolherTudo
		}
	};

	static PARTS = {
		corpo: { template: `modules/${MODULO}/templates/painel-campo.hbs`, scrollable: [".gl-painel-lista"] }
	};

	/* Sem estado salvo, o painel nasce como ícone para não cobrir a cena. */
	get minimizado() {
		return estadoPainel(this.constructor.CHAVE).minimizado ?? true;
	}

	get abertas() {
		return { ...ABERTAS_PADRAO, ...estadoPainel(this.constructor.CHAVE).abertas };
	}

	posicaoPadrao() {
		const lateral = document.getElementById("sidebar")?.getBoundingClientRect();
		return { left: Math.round((lateral?.left || window.innerWidth) - LARGURA - 16), top: Math.round(window.innerHeight * 0.4) };
	}

	/* Abre o painel (tira do ícone), ligando-o se este usuário o tinha desligado. */
	static async abrir() {
		if (!opcao("painelCampo")) await game.settings.set(MODULO, "painelCampo", true);
		await salvarEstadoPainel(this.CHAVE, { minimizado: false });
		this.sincronizar();
	}

	static registrar() {
		game.socket.on(SOCKET, (msg) => {
			if (msg?.acao === "campoEnergia") PainelCampoApp.abrir();
		});

		Hooks.once("ready", async () => {
			if (!game.user.isGM) return;
			const nome = "Galrasia: Campo de Energia Positiva";
			if (game.macros.find((m) => m.name === nome)) return;
			await Macro.create({
				name: nome,
				type: "script",
				img: "icons/svg/regen.svg",
				command: `game.modules.get("${MODULO}").api.campoEnergia();`,
				flags: { [MODULO]: { macro: true } }
			});
		});
	}

	async _prepareContext() {
		const personagens = personagensVisiveis()
			.map((actor) => ({ nome: actor.name, img: actor.img, nivel: nivelDe(actor) }))
			.filter((p) => p.nivel > 0)
			.map((p) => ({ ...p, ...recuperacaoDescanso(p.nivel) }));
		const abertas = this.abertas;
		const regras = REGRAS.map((r) => ({ ...r, aberta: !!abertas[r.id] }));
		return { minimizado: this.minimizado, mestre: game.user.isGM, abertas, regras, personagens };
	}

	/* Abrir ou fechar uma seção fica salvo por usuário, sem redesenhar o painel. */
	async _onRender(context, options) {
		await super._onRender(context, options);
		for (const secao of this.element.querySelectorAll("details[data-secao]")) {
			secao.addEventListener("toggle", () => {
				/* Uma seção que já nasce aberta também dispara "toggle"; só grava o que mudou. */
				if (!!this.abertas[secao.dataset.secao] === secao.open) return;
				const abertas = { ...this.abertas, [secao.dataset.secao]: secao.open };
				salvarEstadoPainel(this.constructor.CHAVE, { abertas });
			});
		}
	}

	static async #recolherTudo() {
		const abertas = Object.fromEntries([...this.element.querySelectorAll("details[data-secao]")].map((d) => [d.dataset.secao, false]));
		await salvarEstadoPainel(this.constructor.CHAVE, { abertas });
		this.render();
	}

	/* O mestre abre o painel na tela de todos os jogadores conectados. */
	static #mostrarTodos() {
		if (!game.user.isGM) return;
		game.socket.emit(SOCKET, { acao: "campoEnergia" });
		ui.notifications.info(game.i18n.localize("GALRASIA.Campo.Mostrada"));
	}
}
