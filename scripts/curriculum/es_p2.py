"""Units 5-8 (A2 & B1) curriculum for OpenLingo's Spanish course (es_from_pt)."""

from __future__ import annotations

from scripts.curriculum.schema_builder import (
    ex_dl,
    ex_fb,
    ex_ls,
    ex_lt,
    ex_mc,
    ex_mp,
    ex_sp,
    ex_tt,
    ex_wb,
    guidebook,
    lesson,
    phrase,
    story,
    story_dlg,
    story_match,
    story_nar,
    story_q,
    tip,
    unit,
    vocab,
)

CEFR_RANGE = "A1 – B1"

SECTION_2 = 2
SECTION_2_TITLE_PT = "Seção 2: Cidade, Viagens & Passado"
SECTION_2_TITLE_EN = "Section 2: City, Travel & Past"
CEFR_A2 = "A2"

SECTION_3 = 3
SECTION_3_TITLE_PT = "Seção 3: Trabalho, Opiniões & Cultura"
SECTION_3_TITLE_EN = "Section 3: Work, Opinions & Culture"
CEFR_B1 = "B1"


# ---------------------------------------------------------------------------
# Unit 5: Compras, Roupas & Restaurante (A2)
# ---------------------------------------------------------------------------

u5_guidebook = guidebook(
    overview_pt=(
        "Nesta unidade A2, você ganha autonomia para fazer compras, experimentar roupas, "
        "comparar preços, pedir pratos no restaurante e negociar no mercado local — "
        "evitando armadilhas clássicas entre português e espanhol."
    ),
    overview_en=(
        "In this A2 unit, you gain confidence shopping for clothes, comparing prices, "
        "ordering meals at restaurants, and buying fresh produce at local markets while "
        "avoiding classic Portuguese-Spanish traps."
    ),
    tips=[
        tip(
            title_pt="'Talla' vs 'Tamaño', 'probarse' e 'la ropa' no singular",
            title_en="'Talla' vs 'Tamaño', 'probarse', and singular 'la ropa'",
            body_pt=(
                "Para tamanho de roupas e calçados use 'talla' (em alguns países, 'número' "
                "para sapatos); reserve 'tamaño' para dimensões gerais de objetos. Para "
                "experimentar uma peça use o verbo reflexivo 'probarse' ('¿Puedo probármela?'). "
                "Atenção: 'la ropa' (a roupa) é quase sempre usada no singular em espanhol."
            ),
            body_en=(
                "Use 'talla' for clothing sizes and 'tamaño' for general object dimensions. "
                "To try clothes on, use the reflexive verb 'probarse' ('¿Puedo probármela?'). "
                "Also note that 'la ropa' (clothes) stays singular in Spanish."
            ),
        ),
        tip(
            title_pt="O verbo 'quedar' para caimento e 'costar' para preços",
            title_en="Using 'quedar' for fit and 'costar' for prices",
            body_pt=(
                "Assim como 'gustar', 'quedar' concorda com a peça de roupa: 'Esta camisa "
                "me queda bien' (singular) ou 'Estos pantalones me quedan grandes' (plural). "
                "O mesmo vale para preços: '¿Cuánto cuesta esta chaqueta?' vs '¿Cuánto "
                "cuestan estos zapatos?'."
            ),
            body_en=(
                "Like 'gustar', 'quedar' agrees with the clothing item: 'Esta camisa me queda "
                "bien' (singular) vs 'Estos pantalones me quedan grandes' (plural). The same "
                "applies to 'costar': '¿Cuánto cuesta?' vs '¿Cuánto cuestan?'."
            ),
        ),
        tip(
            title_pt="Mesa e mercado sem falsos cognatos",
            title_en="Dining and market shopping without false friends",
            body_pt=(
                "No restaurante, peça 'la cuenta' (a conta — nunca 'el cuento', que é história), "
                "lembre que 'propina' é gorjeta e 'exquisito' significa delicioso. No mercado, "
                "peça 'medio kilo' ou 'cien gramos' e observe o contexto de 'plátano' / 'banana'."
            ),
            body_en=(
                "At restaurants, ask for 'la cuenta' (the check — not 'el cuento', which means "
                "story), remember 'propina' means tip, and 'exquisito' means delicious. At local "
                "markets, order by weight with 'medio kilo' or 'cien gramos'."
            ),
        ),
    ],
    key_phrases=[
        phrase(
            target="¿Puedo probármela en otra talla?",
            phonetic="/ˈpweðo pɾoˈβaɾmela en ˈotɾa ˈtaʎa/",
            translation_pt="Posso experimentá-la em outro tamanho?",
            translation_en="Can I try it on in another size?",
        ),
        phrase(
            target="Esta camisa me queda un poco grande.",
            phonetic="/ˈesta kaˈmisa me ˈkeða um ˈpoko ˈɡɾande/",
            translation_pt="Esta camisa fica um pouco grande em mim.",
            translation_en="This shirt is a little too big on me.",
        ),
        phrase(
            target="¿Cuánto cuesta esta chaqueta con descuento?",
            phonetic="/ˈkwanto ˈkwesta ˈesta tʃaˈketa kon desˈkwento/",
            translation_pt="Quanto custa esta jaqueta com desconto?",
            translation_en="How much does this jacket cost with the discount?",
        ),
        phrase(
            target="¿Puedo pagar con tarjeta o solo en efectivo?",
            phonetic="/ˈpweðo paˈɣaɾ kon taɾˈxeta o ˈsolo en efekˈtiβo/",
            translation_pt="Posso pagar com cartão ou só em dinheiro?",
            translation_en="Can I pay by card or only in cash?",
        ),
        phrase(
            target="Quisiera el plato del día sin picante, por favor.",
            phonetic="/kiˈsjeɾa el ˈplato ðel ˈdia sim piˈkante poɾ faˈβoɾ/",
            translation_pt="Eu gostaria do prato do dia sem pimenta, por favor.",
            translation_en="I would like the dish of the day without spice, please.",
        ),
        phrase(
            target="¿Nos trae la cuenta cuando pueda, por favor?",
            phonetic="/nos ˈtɾae la ˈkwenta ˈkwando ˈpweða poɾ faˈβoɾ/",
            translation_pt="O senhor nos traz a conta quando puder, por favor?",
            translation_en="Could you bring us the check when you can, please?",
        ),
    ],
)

u5_l1 = lesson(
    lid="es_u5_l1",
    title_pt="Lojas & Tamanhos",
    title_en="Shops & Sizes",
    icon="accessory_scarf",
    xp_reward=35,
    vocab_items=[
        vocab(
            word="Probarse",
            translation="Experimentar (roupas)",
            phonetic="/pɾoˈβaɾse/",
            example_sentence="¿Dónde puedo probarme este abrigo?",
            example_translation="Onde posso experimentar este casaco?",
        ),
        vocab(
            word="Talla",
            translation="Tamanho (de roupa)",
            phonetic="/ˈtaʎa/",
            example_sentence="Busco una camisa en talla mediana.",
            example_translation="Procuro uma camisa no tamanho médio.",
        ),
        vocab(
            word="Camisa",
            translation="Camisa",
            phonetic="/kaˈmisa/",
            example_sentence="Esta camisa azul es muy cómoda.",
            example_translation="Esta camisa azul é muito confortável.",
        ),
        vocab(
            word="Quedar bien",
            translation="Servir / Ficar bem",
            phonetic="/keˈðaɾ ˈbjen/",
            example_sentence="Esa chaqueta te queda muy bien.",
            example_translation="Essa jaqueta fica muito bem em você.",
        ),
        vocab(
            word="Probador",
            translation="Provador",
            phonetic="/pɾoβaˈðoɾ/",
            example_sentence="Los probadores están al fondo a la derecha.",
            example_translation="Os provadores ficam no fundo à direita.",
        ),
        vocab(
            word="Pantalón",
            translation="Calça",
            phonetic="/pantaˈlon/",
            example_sentence="Necesito un pantalón más largo.",
            example_translation="Preciso de uma calça mais comprida.",
        ),
    ],
    exercises=[
        ex_mc(
            eid="es5_1_1",
            prompt_pt="Qual palavra significa o tamanho de uma peça de roupa em espanhol?",
            prompt_en="Which word means clothing size in Spanish?",
            source_text="Tamanho (de roupa)",
            options=[
                ("Talla", "accessory_scarf"),
                ("Cuenta", "ticket"),
                ("Propina", "gift_open"),
                ("Salsa", "restaurant"),
            ],
            correct_answer="Talla",
            audio_text="Talla",
            explanation_pt="Em lojas de roupa, usa-se sempre 'talla' (talla pequeña, mediana, grande).",
            explanation_en="In clothing stores, use 'talla' for garment size.",
        ),
        ex_fb(
            eid="es5_1_2",
            prompt_pt="Complete a frase no provador:",
            prompt_en="Complete the sentence at the fitting room:",
            source_text="Disculpe, ¿puedo ___ esta chaqueta en talla mediana?",
            audio_text="Disculpe, ¿puedo probarme esta chaqueta en talla mediana?",
            options=["probarme", "probo", "quedarme"],
            correct_answer="probarme",
            explanation_pt="Após 'puedo', o verbo vai no infinitivo com o pronome 'me' colado: 'probarme'.",
            explanation_en="After 'puedo', keep the infinitive and attach 'me': 'probarme'.",
        ),
        ex_wb(
            eid="es5_1_3",
            prompt_pt="Monte em espanhol: \"Onde fica o provador?\"",
            prompt_en="Build in Spanish: \"Where is the fitting room?\"",
            source_text="Onde fica o provador?",
            audio_text="¿Dónde está el probador?",
            word_bank=["Dónde", "está", "el", "probador", "la", "talla", "camisa"],
            accepted_answers=["Dónde está el probador", "¿Dónde está el probador?"],
            hint_pt="Use Dónde está el...",
            hint_en="Use Dónde está el...",
        ),
        ex_ls(
            eid="es5_1_4",
            prompt_pt="Ouça a cliente e escolha o que ela precisa:",
            prompt_en="Listen to the customer and choose what she needs:",
            audio_text="Esta camisa me queda muy estrecha, necesito una talla más grande.",
            options=[
                "A camisa está apertada; ela precisa de um tamanho maior",
                "A camisa está grande demais; ela quer um desconto",
                "Ela quer devolver o recibo no caixa",
            ],
            correct_answer="A camisa está apertada; ela precisa de um tamanho maior",
            explanation_pt="'Estrecha' significa apertada/justa, e 'más grande' indica tamanho maior.",
            explanation_en="'Estrecha' means tight/narrow, and 'más grande' means a bigger size.",
        ),
        ex_sp(
            eid="es5_1_5",
            prompt_pt="Diga em espanhol que a camisa fica bem:",
            prompt_en="Say in Spanish that the shirt fits well:",
            source_text="Esta camisa me queda muy bien",
            audio_text="Esta camisa me queda muy bien.",
            phonetic="/ˈesta kaˈmisa me ˈkeða mui ˈbjen/",
            accepted_answers=["esta camisa me queda muy bien"],
        ),
        ex_dl(
            eid="es5_1_6",
            prompt_pt="Responda à vendedora da loja:",
            prompt_en="Reply to the shop assistant:",
            speaker_name="Dependienta",
            speaker_voice_id=2,
            source_text="¿Qué talla buscas para estos pantalones?",
            audio_text="¿Qué talla buscas para estos pantalones?",
            reply_prefix="Tú:",
            options=[
                "Busco una talla mediana, por favor.",
                "Sin picante y con tarjeta, gracias.",
                "La cuenta está al fondo a la derecha.",
            ],
            correct_answer="Busco una talla mediana, por favor.",
            explanation_pt="'Una talla mediana' responde diretamente à pergunta sobre o tamanho.",
            explanation_en="'Una talla mediana' directly answers the question about size.",
        ),
    ],
)

u5_l2 = lesson(
    lid="es_u5_l2",
    title_pt="Preços & Pagamentos",
    title_en="Prices & Payments",
    icon="ticket",
    xp_reward=35,
    vocab_items=[
        vocab(
            word="Costar",
            translation="Custar",
            phonetic="/kosˈtaɾ/",
            example_sentence="¿Cuánto cuesta este bolso?",
            example_translation="Quanto custa esta bolsa?",
        ),
        vocab(
            word="Descuento",
            translation="Desconto",
            phonetic="/desˈkwento/",
            example_sentence="Los abrigos tienen un veinte por ciento de descuento.",
            example_translation="Os casacos têm vinte por cento de desconto.",
        ),
        vocab(
            word="Efectivo",
            translation="Dinheiro (em espécie)",
            phonetic="/efekˈtiβo/",
            example_sentence="Prefiero pagar en efectivo.",
            example_translation="Prefiro pagar em dinheiro.",
        ),
        vocab(
            word="Tarjeta",
            translation="Cartão",
            phonetic="/taɾˈxeta/",
            example_sentence="¿Aceptan tarjeta de crédito?",
            example_translation="Vocês aceitam cartão de crédito?",
        ),
        vocab(
            word="Recibo",
            translation="Recibo / Nota fiscal",
            phonetic="/reˈsiβo/",
            example_sentence="Guarda el recibo por si quieres cambiarlo.",
            example_translation="Guarde o recibo caso queira trocá-lo.",
        ),
        vocab(
            word="Barato",
            translation="Barato",
            phonetic="/baˈɾato/",
            example_sentence="Este mercado es mucho más barato.",
            example_translation="Este mercado é muito mais barato.",
        ),
    ],
    exercises=[
        ex_mp(
            eid="es5_2_1",
            prompt_pt="Combine os termos de compras com a tradução:",
            prompt_en="Match the shopping terms with their translation:",
            pairs=[
                ("Descuento", "Desconto"),
                ("Efectivo", "Dinheiro em espécie"),
                ("Tarjeta", "Cartão"),
                ("Recibo", "Recibo"),
                ("Barato", "Barato"),
            ],
        ),
        ex_fb(
            eid="es5_2_2",
            prompt_pt="Complete a pergunta sobre o preço:",
            prompt_en="Complete the question about the price:",
            source_text="¿Cuánto ___ estos zapatos negros?",
            audio_text="¿Cuánto cuestan estos zapatos negros?",
            options=["cuestan", "cuesta", "pagan"],
            correct_answer="cuestan",
            explanation_pt="Como 'estos zapatos' está no plural, o verbo 'costar' vai para 'cuestan'.",
            explanation_en="Because 'estos zapatos' is plural, 'costar' takes the plural form 'cuestan'.",
        ),
        ex_wb(
            eid="es5_2_3",
            prompt_pt="Monte em espanhol: \"Posso pagar com cartão?\"",
            prompt_en="Build in Spanish: \"Can I pay by card?\"",
            source_text="Posso pagar com cartão?",
            audio_text="¿Puedo pagar con tarjeta?",
            word_bank=["Puedo", "pagar", "con", "tarjeta", "efectivo", "cuesta"],
            accepted_answers=["Puedo pagar con tarjeta", "¿Puedo pagar con tarjeta?"],
            explanation_pt="Em espanhol dizemos 'pagar con tarjeta' (sem artigo) e 'pagar en efectivo'.",
            explanation_en="Spanish uses 'pagar con tarjeta' (no article) and 'pagar en efectivo'.",
        ),
        ex_lt(
            eid="es5_2_4",
            prompt_pt="Ouça e digite a frase do caixa:",
            prompt_en="Listen and type the cashier's sentence:",
            audio_text="Esta chaqueta tiene treinta por ciento de descuento",
            accepted_answers=[
                "Esta chaqueta tiene treinta por ciento de descuento",
                "Esta chaqueta tiene treinta por ciento de descuento.",
                "Esta chaqueta tiene 30 por ciento de descuento",
            ],
            hint_pt="Escreva o número por extenso: treinta...",
            hint_en="Spell out the number: treinta...",
        ),
        ex_sp(
            eid="es5_2_5",
            prompt_pt="Pergunte o preço de uma peça:",
            prompt_en="Ask the price of an item:",
            source_text="¿Cuánto cuesta esta camisa?",
            audio_text="¿Cuánto cuesta esta camisa?",
            phonetic="/ˈkwanto ˈkwesta ˈesta kaˈmisa/",
            accepted_answers=["cuánto cuesta esta camisa", "cuanto cuesta esta camisa"],
        ),
        ex_tt(
            eid="es5_2_6",
            prompt_pt="Escreva em espanhol: \"Quero pagar em dinheiro\"",
            prompt_en="Write in Spanish: \"I want to pay in cash\"",
            source_text="Quero pagar em dinheiro",
            accepted_answers=[
                "Quiero pagar en efectivo",
                "Quiero pagar en efectivo.",
                "Yo quiero pagar en efectivo",
            ],
            hint_pt="Lembre-se da preposição: en efectivo.",
            hint_en="Remember the preposition: en efectivo.",
        ),
    ],
)

u5_l3 = lesson(
    lid="es_u5_l3",
    title_pt="Jantar Fora",
    title_en="Dining Out",
    icon="restaurant",
    xp_reward=35,
    vocab_items=[
        vocab(
            word="La cuenta",
            translation="A conta",
            phonetic="/la ˈkwenta/",
            example_sentence="¿Nos trae la cuenta, por favor?",
            example_translation="O senhor nos traz a conta, por favor?",
        ),
        vocab(
            word="Sin picante",
            translation="Sem pimenta",
            phonetic="/sim piˈkante/",
            example_sentence="Quiero los tacos sin picante, por favor.",
            example_translation="Quero os tacos sem pimenta, por favor.",
        ),
        vocab(
            word="Camarero",
            translation="Garçom",
            phonetic="/kamaˈɾeɾo/",
            example_sentence="El camarero recomendó la sopa de verduras.",
            example_translation="O garçom recomendou a sopa de legumes.",
        ),
        vocab(
            word="Postre",
            translation="Sobremesa",
            phonetic="/ˈpostɾe/",
            example_sentence="De postre, vamos a compartir un flan.",
            example_translation="De sobremesa, vamos dividir um pudim.",
        ),
        vocab(
            word="Propina",
            translation="Gorjeta",
            phonetic="/pɾoˈpina/",
            example_sentence="¿La propina está incluida en la cuenta?",
            example_translation="A gorjeta está incluída na conta?",
        ),
        vocab(
            word="Para llevar",
            translation="Para viagem / Para levar",
            phonetic="/ˈpaɾa ʎeˈβaɾ/",
            example_sentence="El arroz con pollo es para llevar.",
            example_translation="O arroz com frango é para levar.",
        ),
    ],
    exercises=[
        ex_dl(
            eid="es5_3_1",
            prompt_pt="Responda ao garçom no restaurante:",
            prompt_en="Reply to the waiter at the restaurant:",
            speaker_name="Camarero",
            speaker_voice_id=5,
            source_text="¿Desean pedir algo de beber o empezamos con la comida?",
            audio_text="¿Desean pedir algo de beber o empezamos con la comida?",
            reply_prefix="Tú:",
            options=[
                "Para empezar, una jarra de agua sin gas, por favor.",
                "Busco una talla mediana en el probador.",
                "Sí, el descuento de la camisa es en efectivo.",
            ],
            correct_answer="Para empezar, una jarra de agua sin gas, por favor.",
            explanation_pt="O garçom pergunta se querem pedir bebidas ou começar com a comida.",
            explanation_en="The waiter asks if you'd like drinks first or to start ordering food.",
        ),
        ex_mc(
            eid="es5_3_2",
            prompt_pt="Cuidado com o falso amigo! O que significa \"propina\" em espanhol?",
            prompt_en="Watch the false friend! What does \"propina\" mean in Spanish?",
            source_text="Propina",
            audio_text="La propina",
            options=[
                ("Gorjeta", "gift_open"),
                ("Soborno", "warning"),
                ("Sobremesa", "croissant"),
                ("Cardápio", "book"),
            ],
            correct_answer="Gorjeta",
            explanation_pt="'Propina' em espanhol é a gorjeta deixada ao garçom — nunca tem sentido negativo.",
            explanation_en="'Propina' simply means a waiter's tip in Spanish, never a bribe.",
        ),
        ex_fb(
            eid="es5_3_3",
            prompt_pt="Complete o pedido especial:",
            prompt_en="Complete the special food request:",
            source_text="Soy alérgico al maní y prefiero la salsa ___ picante.",
            audio_text="Soy alérgico al maní y prefiero la salsa sin picante.",
            options=["sin", "con", "para"],
            correct_answer="sin",
            explanation_pt="'Sin picante' significa sem pimenta; 'salsa' é molho.",
            explanation_en="'Sin picante' means without spice; 'salsa' means sauce.",
        ),
        ex_wb(
            eid="es5_3_4",
            prompt_pt="Monte em espanhol: \"A conta, por favor\"",
            prompt_en="Build in Spanish: \"The check, please\"",
            source_text="A conta, por favor",
            audio_text="La cuenta, por favor.",
            word_bank=["La", "cuenta", "por", "favor", "cuento", "propina", "talla"],
            accepted_answers=["La cuenta por favor", "La cuenta, por favor"],
            explanation_pt="Use sempre 'la cuenta' para pedir a conta do restaurante.",
            explanation_en="Always use 'la cuenta' to ask for the restaurant bill.",
        ),
        ex_ls(
            eid="es5_3_5",
            prompt_pt="Ouça o pedido e marque o que o cliente quer:",
            prompt_en="Listen to the order and choose what the customer wants:",
            audio_text="Quisiera una ensalada verde y el pollo asado para llevar.",
            options=[
                "Salada verde e frango assado para viagem",
                "Sopa quente e sobremesa na mesa",
                "Água com gás sem gelo para beber agora",
            ],
            correct_answer="Salada verde e frango assado para viagem",
            explanation_pt="'Para llevar' indica comida embalada para viagem.",
            explanation_en="'Para llevar' means takeout / to go.",
        ),
        ex_sp(
            eid="es5_3_6",
            prompt_pt="Fale em voz alta para pedir sem pimenta:",
            prompt_en="Speak aloud to order without spice:",
            source_text="Sin picante, por favor",
            audio_text="Sin picante, por favor.",
            phonetic="/sim piˈkante poɾ faˈβoɾ/",
            accepted_answers=["sin picante por favor"],
        ),
    ],
)

u5_l4 = lesson(
    lid="es_u5_l4",
    title_pt="Mercado Local & Frutas",
    title_en="Local Market & Fruits",
    icon="apple",
    xp_reward=35,
    vocab_items=[
        vocab(
            word="Fresco",
            translation="Fresco",
            phonetic="/ˈfɾesko/",
            example_sentence="Las frutas del mercado están muy frescas.",
            example_translation="As frutas do mercado estão muito frescas.",
        ),
        vocab(
            word="Maduro",
            translation="Maduro",
            phonetic="/maˈðuɾo/",
            example_sentence="¿Estos aguacates ya están maduros?",
            example_translation="Estes abacates já estão maduros?",
        ),
        vocab(
            word="Manzana",
            translation="Maçã",
            phonetic="/manˈsana/",
            example_sentence="Me llevo cuatro manzanas rojas.",
            example_translation="Vou levar quatro maçãs vermelhas.",
        ),
        vocab(
            word="Plátano",
            translation="Banana",
            phonetic="/ˈplatano/",
            example_sentence="Quiero medio kilo de plátanos maduros.",
            example_translation="Quero meio quilo de bananas maduras.",
        ),
        vocab(
            word="Medio kilo",
            translation="Meio quilo",
            phonetic="/ˈmeðjo ˈkilo/",
            example_sentence="Deme medio kilo de tomates, por favor.",
            example_translation="Me dê meio quilo de tomates, por favor.",
        ),
        vocab(
            word="Bolsa",
            translation="Sacola",
            phonetic="/ˈbolsa/",
            example_sentence="Traje mi propia bolsa reutilizable.",
            example_translation="Trouxe minha própria sacola reutilizável.",
        ),
    ],
    exercises=[
        ex_mp(
            eid="es5_4_1",
            prompt_pt="Combine os itens da feira com o significado:",
            prompt_en="Match the market items with their meaning:",
            pairs=[
                ("Manzana", "Maçã"),
                ("Plátano", "Banana"),
                ("Fresco", "Fresco"),
                ("Maduro", "Maduro"),
                ("Bolsa", "Sacola"),
            ],
        ),
        ex_mc(
            eid="es5_4_2",
            prompt_pt="Como você pede 'meio quilo de maçãs' na feira?",
            prompt_en="How do you ask for 'half a kilo of apples' at the market?",
            source_text="Meio quilo de maçãs",
            options=[
                ("Medio kilo de manzanas", "apple"),
                ("Media talla de quesos", "cheese"),
                ("Un vaso de pan", "bread"),
                ("Una cuenta de leche", "milk"),
            ],
            correct_answer="Medio kilo de manzanas",
            audio_text="Medio kilo de manzanas",
        ),
        ex_fb(
            eid="es5_4_3",
            prompt_pt="Complete a pergunta para o feirante:",
            prompt_en="Complete the question for the vendor:",
            source_text="¿Estos mangos están listos para hoy o todavía no están ___?",
            audio_text="¿Estos mangos están listos para hoy o todavía no están maduros?",
            options=["maduros", "baratos", "estrechos"],
            correct_answer="maduros",
            explanation_pt="Atenção: 'todavía' significa 'ainda' em espanhol! E 'maduros' concorda no plural com 'mangos'.",
            explanation_en="Note 'todavía' means 'still/yet' in Spanish, and 'maduros' agrees in plural with 'mangos'.",
        ),
        ex_wb(
            eid="es5_4_4",
            prompt_pt="Monte em espanhol: \"Não preciso de sacola, obrigado\"",
            prompt_en="Build in Spanish: \"I don't need a bag, thank you\"",
            source_text="Não preciso de sacola, obrigado",
            audio_text="No necesito bolsa, gracias.",
            word_bank=["No", "necesito", "bolsa", "gracias", "tengo", "cuenta", "talla"],
            accepted_answers=[
                "No necesito bolsa gracias",
                "No necesito bolsa, gracias",
                "No necesito una bolsa, gracias",
            ],
        ),
        ex_lt(
            eid="es5_4_5",
            prompt_pt="Ouça e digite o pedido na barraca de frutas:",
            prompt_en="Listen and type the fruit stand order:",
            audio_text="Quiero medio kilo de fresas frescas",
            accepted_answers=[
                "Quiero medio kilo de fresas frescas",
                "Quiero medio kilo de fresas frescas.",
            ],
        ),
        ex_tt(
            eid="es5_4_6",
            prompt_pt="Escreva em espanhol: \"Quanto custam estas bananas?\"",
            prompt_en="Write in Spanish: \"How much are these bananas?\"",
            source_text="Quanto custam estas bananas?",
            accepted_answers=[
                "¿Cuánto cuestan estos plátanos?",
                "Cuánto cuestan estos plátanos",
                "¿Cuánto cuestan estas bananas?",
                "Cuánto cuestan estas bananas",
            ],
            hint_pt="Use ¿Cuánto cuestan...?",
            hint_en="Use ¿Cuánto cuestan...?",
        ),
    ],
)

u5_l5 = lesson(
    lid="es_u5_l5",
    title_pt="Revisão Compras & Mesa",
    title_en="Shopping & Dining Review",
    kind="review",
    icon="trophy",
    xp_reward=45,
    vocab_items=[
        vocab(
            word="Oferta",
            translation="Promoção / Oferta",
            phonetic="/oˈfeɾta/",
            example_sentence="Hoy todas las camisas están en oferta.",
            example_translation="Hoje todas as camisas estão em promoção.",
        ),
        vocab(
            word="Devolución",
            translation="Devolução / Troca",
            phonetic="/deβoluˈsjon/",
            example_sentence="¿Cuál es el plazo para devolución?",
            example_translation="Qual é o prazo para devolução?",
        ),
        vocab(
            word="Menú del día",
            translation="Prato / Menu do dia",
            phonetic="/meˈnu ðel ˈdia/",
            example_sentence="El menú del día incluye bebida y postre.",
            example_translation="O menu do dia inclui bebida e sobremesa.",
        ),
        vocab(
            word="Alergia",
            translation="Alergia",
            phonetic="/aˈleɾxja/",
            example_sentence="Tengo alergia a los mariscos.",
            example_translation="Tenho alergia a frutos do mar.",
        ),
        vocab(
            word="Cambio",
            translation="Troco / Troca",
            phonetic="/ˈkambjo/",
            example_sentence="Aquí tiene su recibo y su cambio.",
            example_translation="Aqui está o seu recibo e o seu troco.",
        ),
    ],
    exercises=[
        ex_dl(
            eid="es5_5_1",
            prompt_pt="Complete o atendimento no restaurante:",
            prompt_en="Complete the restaurant interaction:",
            speaker_name="Camarera",
            speaker_voice_id=1,
            source_text="¿Todo estuvo bien con la cena? ¿Desean algún postre?",
            audio_text="¿Todo estuvo bien con la cena? ¿Desean algún postre?",
            reply_prefix="Tú:",
            options=[
                "Estuvo delicioso, pero solo queremos la cuenta, por favor.",
                "Busco unos pantalones en talla grande.",
                "Pague con tarjeta el recibo del mercado.",
            ],
            correct_answer="Estuvo delicioso, pero solo queremos la cuenta, por favor.",
        ),
        ex_fb(
            eid="es5_5_2",
            prompt_pt="Complete com a concordância correta de 'quedar':",
            prompt_en="Complete with the right agreement for 'quedar':",
            source_text="Me gustan estos zapatos, pero me ___ un poco grandes.",
            audio_text="Me gustan estos zapatos, pero me quedan un poco grandes.",
            options=["quedan", "queda", "cuestan"],
            correct_answer="quedan",
        ),
        ex_wb(
            eid="es5_5_3",
            prompt_pt="Monte em espanhol: \"Tenho alergia a nozes\"",
            prompt_en="Build in Spanish: \"I am allergic to nuts\"",
            source_text="Tenho alergia a nozes",
            audio_text="Tengo alergia a las nueces.",
            word_bank=["Tengo", "alergia", "a", "las", "nueces", "sin", "picante", "propina"],
            accepted_answers=[
                "Tengo alergia a las nueces",
                "Tengo alergia a las nueces.",
                "Yo tengo alergia a las nueces",
            ],
        ),
        ex_ls(
            eid="es5_5_4",
            prompt_pt="Ouça a vendedora e escolha o sentido correto:",
            prompt_en="Listen to the clerk and choose the right meaning:",
            audio_text="Con el recibo tienes quince días para hacer un cambio.",
            options=[
                "Com o recibo você tem 15 dias para fazer uma troca",
                "Não aceitamos cartão de crédito hoje",
                "Os sapatos estão com 15 por cento de desconto",
            ],
            correct_answer="Com o recibo você tem 15 dias para fazer uma troca",
        ),
        ex_lt(
            eid="es5_5_5",
            prompt_pt="Ouça e escreva a frase no caixa:",
            prompt_en="Listen and type the checkout phrase:",
            audio_text="Aquí tiene su recibo y su cambio",
            accepted_answers=[
                "Aquí tiene su recibo y su cambio",
                "Aquí tiene su recibo y su cambio.",
            ],
        ),
        ex_sp(
            eid="es5_5_6",
            prompt_pt="Pratique perguntar se a gorjeta está incluída:",
            prompt_en="Practice asking if the tip is included:",
            source_text="¿La propina está incluida en la cuenta?",
            audio_text="¿La propina está incluida en la cuenta?",
            phonetic="/la pɾoˈpina esˈta iŋˈklwiða en la ˈkwenta/",
            accepted_answers=[
                "la propina está incluida en la cuenta",
                "la propina esta incluida en la cuenta",
            ],
        ),
        ex_tt(
            eid="es5_5_7",
            prompt_pt="Escreva em espanhol: \"Posso experimentar esta camisa azul?\"",
            prompt_en="Write in Spanish: \"Can I try on this blue shirt?\"",
            source_text="Posso experimentar esta camisa azul?",
            accepted_answers=[
                "¿Puedo probarme esta camisa azul?",
                "Puedo probarme esta camisa azul",
                "¿Me puedo probar esta camisa azul?",
                "Me puedo probar esta camisa azul",
            ],
        ),
    ],
)

u5_story = story(
    sid="es_story_5",
    title_pt="La Camisa Azul",
    title_en="The Blue Shirt",
    subtitle_pt="Maya e Tom escolhem uma roupa em Madri e depois saem para jantar.",
    subtitle_en="Maya and Tom shop for an outfit in Madrid and then go out for dinner.",
    icon="accessory_scarf",
    duration_min=4,
    xp_reward=40,
    lines=[
        story_nar(
            sid="es_s5_1",
            text="Es viernes por la tarde. Maya y Tom entran en una tienda del centro antes de cenar.",
            translation_pt="É sexta-feira à tarde. Maya e Tom entram em uma loja do centro antes de jantar.",
            translation_en="It is Friday afternoon. Maya and Tom walk into a downtown shop before dinner.",
            voice_id=0,
        ),
        story_dlg(
            sid="es_s5_2",
            speaker="Tom",
            avatar="avatar_tom",
            text="¡Mira esa camisa azul en el escaparate! Dice que tiene un treinta por ciento de descuento.",
            translation_pt="Olha aquela camisa azul na vitrine! Diz que tem trinta por cento de desconto.",
            translation_en="Look at that blue shirt in the window! It says it is thirty percent off.",
        ),
        story_dlg(
            sid="es_s5_3",
            speaker="Maya",
            avatar="avatar_maya",
            text="Te va a quedar genial. ¿Por qué no buscas tu talla y entras al probador?",
            translation_pt="Vai ficar ótima em você. Por que não procura seu tamanho e entra no provador?",
            translation_en="It is going to look great on you. Why don't you find your size and step into the fitting room?",
        ),
        story_dlg(
            sid="es_s5_4",
            speaker="Tom",
            avatar="avatar_tom",
            text="Voy con la talla mediana... Uf, Maya, me queda un poco estrecha en los hombros.",
            translation_pt="Vou com o tamanho médio... Ufa, Maya, fica um pouco apertada nos ombros.",
            translation_en="I'll take the medium... Whew, Maya, it feels a bit tight in the shoulders.",
        ),
        story_q(
            sid="es_s5_q1",
            question_pt="Qual problema Tom teve ao experimentar a camisa tamanho médio?",
            question_en="What problem did Tom have when trying on the medium shirt?",
            options=[
                "Ela estava cara demais e sem desconto",
                "Ela ficou um pouco apertada nos ombros",
                "A loja não aceitava pagamento com cartão",
            ],
            correct_index=1,
        ),
        story_dlg(
            sid="es_s5_5",
            speaker="Maya",
            avatar="avatar_maya",
            text="Pide la talla grande. Aquí hay otra azul igual y cuesta solo veinticinco euros.",
            translation_pt="Peça o tamanho grande. Aqui há outra azul igual e custa só vinte e cinco euros.",
            translation_en="Ask for the large. Here is another blue one just like it, and it only costs twenty-five euros.",
        ),
        story_dlg(
            sid="es_s5_6",
            speaker="Tom",
            avatar="avatar_tom",
            text="¡Perfecto, esta me queda mucho mejor! Voy a pagar con tarjeta y guardo el recibo.",
            translation_pt="Perfeito, esta fica muito melhor em mim! Vou pagar com cartão e guardar o recibo.",
            translation_en="Perfect, this one fits much better! I'll pay by card and keep the receipt.",
        ),
        story_nar(
            sid="es_s5_7",
            text="Media hora después, los dos se sientan en un restaurante cercano para celebrar.",
            translation_pt="Meia hora depois, os dois se sentam em um restaurante próximo para comemorar.",
            translation_en="Half an hour later, both sit down at a nearby restaurant to celebrate.",
            voice_id=0,
        ),
        story_dlg(
            sid="es_s5_8",
            speaker="Maya",
            avatar="avatar_maya",
            text="Yo voy a pedir el menú del día con verduras y salsa sin picante, por favor.",
            translation_pt="Eu vou pedir o menu do dia com legumes e molho sem pimenta, por favor.",
            translation_en="I am going to order the dish of the day with vegetables and mild sauce, please.",
        ),
        story_dlg(
            sid="es_s5_9",
            speaker="Tom",
            avatar="avatar_tom",
            text="Y después compartimos un postre. ¡La cena corre por mi cuenta hoy!",
            translation_pt="E depois dividimos uma sobremesa. O jantar é por minha conta hoje!",
            translation_en="And afterward we share a dessert. Dinner is on me tonight!",
        ),
        story_dlg(
            sid="es_s5_10",
            speaker="Maya",
            avatar="avatar_maya",
            text="¡Gracias, Tom! Estrenas tu camisa azul con una cena deliciosa.",
            translation_pt="Obrigada, Tom! Você estreia sua camisa azul com um jantar delicioso.",
            translation_en="Thanks, Tom! You get to break in your blue shirt with a delicious dinner.",
        ),
        story_q(
            sid="es_s5_q2",
            question_pt="O que Maya pediu no restaurante?",
            question_en="What did Maya order at the restaurant?",
            options=[
                "O menu do dia com legumes e molho sem pimenta",
                "Apenas uma salada para viagem",
                "Duas sobremesas com muita pimenta",
            ],
            correct_index=0,
        ),
        story_match(
            sid="es_s5_match",
            pairs=[
                ("Descuento", "Desconto"),
                ("Probador", "Provador"),
                ("Estrecha", "Apertada"),
                ("Recibo", "Recibo"),
                ("Sin picante", "Sem pimenta"),
            ],
        ),
    ],
)

u5 = unit(
    uid="es_u5",
    number=5,
    section=SECTION_2,
    section_title_pt=SECTION_2_TITLE_PT,
    section_title_en=SECTION_2_TITLE_EN,
    cefr=CEFR_A2,
    title_pt="Compras, Roupas & Restaurante",
    title_en="Shopping, Clothes & Dining",
    subtitle_pt="Experimente roupas, compare preços, peça pratos no restaurante e compre no mercado local.",
    subtitle_en="Try on clothes, compare prices, order at restaurants, and shop at local markets.",
    theme_color="#059669",
    chest_id="es_u5_chest",
    guidebook=u5_guidebook,
    story=u5_story,
    lessons=[u5_l1, u5_l2, u5_l3, u5_l4, u5_l5],
)


# ---------------------------------------------------------------------------
# Unit 6: Pretérito, Memórias & Fim de Semana (A2)
# ---------------------------------------------------------------------------

u6_guidebook = guidebook(
    overview_pt=(
        "Nesta unidade A2, você domina os dois grandes tempos do passado em espanhol: "
        "o Pretérito Indefinido (ações concluídas, inclusive irregulares essenciais) e o "
        "Pretérito Imperfecto (cenário, hábitos e memórias)."
    ),
    overview_en=(
        "In this A2 unit, you master the two core past tenses in Spanish: the Preterite "
        "(completed actions, including essential irregulars) and the Imperfect (background, "
        "habits, and memories)."
    ),
    tips=[
        tip(
            title_pt="Pretérito Indefinido regular e o papel do acento",
            title_en="Regular Preterite and the role of written accents",
            body_pt=(
                "Nos verbos regulares em -ar, use -é, -aste, -ó, -amos, -aron ('caminé', "
                "'caminó'). Em -er/-ir, use -í, -iste, -ió, -imos, -ieron ('comí', 'comió', "
                "'vivieron'). O acento final diferencia 'hablo' (eu falo) de 'habló' (ele/ela falou)!"
            ),
            body_en=(
                "For regular -ar verbs, use -é, -aste, -ó, -amos, -aron ('caminé', 'caminó'). "
                "For -er/-ir verbs, use -í, -iste, -ió, -imos, -ieron ('comí', 'comió'). The final "
                "accent distinguishes 'hablo' (I speak) from 'habló' (he/she spoke)!"
            ),
        ),
        tip(
            title_pt="Irregulares essenciais sem acento: 'fui', 'hice', 'tuve', 'dije'",
            title_en="Key unaccented irregulars: 'fui', 'hice', 'tuve', 'dije'",
            body_pt=(
                "Os verbos 'ir' e 'ser' são idênticos no Indefinido ('fui, fuiste, fue, fuimos, "
                "fueron'). Já os irregulares fortes mudam o radical e NÃO levam acento: "
                "'hacer' -> 'hice / hizo', 'tener' -> 'tuve / tuvo', 'decir' -> 'dije / dijeron', "
                "'estar' -> 'estuve', 'poder' -> 'pude'."
            ),
            body_en=(
                "'Ir' and 'ser' share identical preterite forms ('fui, fuiste, fue, fuimos, "
                "fueron'). Strong irregular stems NEVER take written accents: 'hacer' -> 'hice / "
                "hizo', 'tener' -> 'tuve / tuvo', 'decir' -> 'dije / dijeron'."
            ),
        ),
        tip(
            title_pt="Imperfecto vs. Indefinido ('era' vs 'fue')",
            title_en="Imperfect vs. Preterite ('era' vs 'fue')",
            body_pt=(
                "Use o Imperfecto ('era, estaba, tenía, hacía, iba') para descrever cenário, "
                "clima, idade e costumes no passado ('Cuando era niño, hacía mucho calor'). "
                "Use o Indefinido ('fue, empezó, llegamos') para ações pontuais e concluídas "
                "('El viaje fue increíble y de repente llovió')."
            ),
            body_en=(
                "Use the Imperfect ('era, estaba, tenía, hacía, iba') for background, weather, "
                "age, and repeated habits ('Cuando era niño...'). Use the Preterite ('fue, "
                "empezó, llegamos') for completed events moving the story forward."
            ),
        ),
    ],
    key_phrases=[
        phrase(
            target="Ayer caminé por el centro y compré un libro.",
            phonetic="/aˈʝeɾ kamiˈne poɾ el ˈsentɾo i komˈpɾe un ˈliβɾo/",
            translation_pt="Ontem caminhei pelo centro e comprei um livro.",
            translation_en="Yesterday I walked downtown and bought a book.",
        ),
        phrase(
            target="El sábado fui al museo con unos amigos.",
            phonetic="/el ˈsaβaðo ˈfwi al muˈseo kon ˈunos aˈmiɣos/",
            translation_pt="No sábado fui ao museu com uns amigos.",
            translation_en="On Saturday I went to the museum with some friends.",
        ),
        phrase(
            target="No hice nada especial porque tuve mucho trabajo.",
            phonetic="/no ˈise ˈnaða espeˈsjal ˈpoɾke ˈtuβe ˈmutʃo tɾaˈβaxo/",
            translation_pt="Não fiz nada especial porque tive muito trabalho.",
            translation_en="I didn't do anything special because I had a lot of work.",
        ),
        phrase(
            target="Cuando era niño, siempre jugaba en el parque.",
            phonetic="/ˈkwando ˈeɾa ˈniɲo ˈsjempɾe xuˈɣaβa en el ˈpaɾke/",
            translation_pt="Quando eu era criança, sempre brincava no parque.",
            translation_en="When I was a child, I always played in the park.",
        ),
        phrase(
            target="Hacía buen tiempo, pero de repente empezó a llover.",
            phonetic="/aˈsia ˈbwen ˈtjempo ˈpeɾo ðe reˈpente empeˈso a ʎoˈβeɾ/",
            translation_pt="Fazia bom tempo, mas de repente começou a chover.",
            translation_en="The weather was nice, but suddenly it started to rain.",
        ),
        phrase(
            target="¿Qué hiciste el fin de semana pasado?",
            phonetic="/ˈke iˈsiste el ˈfin de seˈmana paˈsaðo/",
            translation_pt="O que você fez no fim de semana passado?",
            translation_en="What did you do last weekend?",
        ),
    ],
)

u6_l1 = lesson(
    lid="es_u6_l1",
    title_pt="Pretérito Indefinido Regular",
    title_en="Regular Preterite",
    icon="clock",
    xp_reward=35,
    vocab_items=[
        vocab(
            word="Ayer",
            translation="Ontem",
            phonetic="/aˈʝeɾ/",
            example_sentence="Ayer estudié español durante una hora.",
            example_translation="Ontem estudei espanhol durante uma hora.",
        ),
        vocab(
            word="Anoche",
            translation="Ontem à noite",
            phonetic="/aˈnotʃe/",
            example_sentence="Anoche cenamos en un restaurante peruano.",
            example_translation="Ontem à noite jantamos em um restaurante peruano.",
        ),
        vocab(
            word="Caminé",
            translation="Caminhei",
            phonetic="/kamiˈne/",
            example_sentence="Caminé veinte minutos hasta la estación.",
            example_translation="Caminhei vinte minutos até a estação.",
        ),
        vocab(
            word="Comió",
            translation="Comeu",
            phonetic="/koˈmjo/",
            example_sentence="Lucía comió paella por primera vez.",
            example_translation="Lucía comeu paella pela primeira vez.",
        ),
        vocab(
            word="Viajamos",
            translation="Viajamos (no passado)",
            phonetic="/bjaˈxamos/",
            example_sentence="El verano pasado viajamos en tren.",
            example_translation="No verão passado viajamos de trem.",
        ),
        vocab(
            word="La semana pasada",
            translation="Na semana passada",
            phonetic="/la seˈmana paˈsaða/",
            example_sentence="La semana pasada visitaron el teatro.",
            example_translation="Na semana passada eles visitaram o teatro.",
        ),
    ],
    exercises=[
        ex_mc(
            eid="es6_1_1",
            prompt_pt="Qual frase está corretamente no Pretérito Indefinido para 'ele falou'?",
            prompt_en="Which sentence correctly uses the Preterite for 'he spoke'?",
            source_text="Ele falou com o diretor ontem.",
            options=[
                ("Él habló con el director ayer.", "chat"),
                ("Él hablo con el director ayer.", "warning"),
                ("Él hablaría con el director ayer.", "clock"),
                ("Él hable con el director ayer.", "book"),
            ],
            correct_answer="Él habló con el director ayer.",
            audio_text="Él habló con el director ayer.",
            explanation_pt="'Hablo' sem acento é presente (eu falo); 'habló' com acento é Pretérito Indefinido (ele/ela falou).",
            explanation_en="'Hablo' without an accent means 'I speak'; 'habló' with an accent means 'he/she spoke'.",
        ),
        ex_fb(
            eid="es6_1_2",
            prompt_pt="Complete com a forma correta de 'comer' no passado:",
            prompt_en="Complete with the right past form of 'comer':",
            source_text="Ayer por la noche ___ pasta casera con mi familia.",
            audio_text="Ayer por la noche comí pasta casera con mi familia.",
            options=["comí", "como", "comió"],
            correct_answer="comí",
            explanation_pt="Para 'yo' em verbos -er/-ir regulares no Indefinido, usamos a terminação -í ('comí').",
            explanation_en="For 'yo' with regular -er/-ir verbs in the Preterite, use the ending -í ('comí').",
        ),
        ex_wb(
            eid="es6_1_3",
            prompt_pt="Monte em espanhol: \"Ontem à noite eles visitaram o museu\"",
            prompt_en="Build in Spanish: \"Last night they visited the museum\"",
            source_text="Ontem à noite eles visitaram o museu",
            audio_text="Anoche visitaron el museo.",
            word_bank=["Anoche", "visitaron", "el", "museo", "visitan", "ayer", "la"],
            accepted_answers=[
                "Anoche visitaron el museo",
                "Anoche visitaron el museo.",
                "Anoche ellos visitaron el museo",
            ],
        ),
        ex_ls(
            eid="es6_1_4",
            prompt_pt="Ouça e escolha o que aconteceu ontem:",
            prompt_en="Listen and choose what happened yesterday:",
            audio_text="Ayer trabajé hasta tarde y después cociné arroz con verduras.",
            options=[
                "Trabalhou até tarde e depois cozinhou arroz com legumes",
                "Foi ao cinema de manhã e almoçou fora",
                "Viajou de ônibus para a casa da irmã",
            ],
            correct_answer="Trabalhou até tarde e depois cozinhou arroz com legumes",
        ),
        ex_sp(
            eid="es6_1_5",
            prompt_pt="Diga em espanhol o que fez ontem:",
            prompt_en="Say in Spanish what you did yesterday:",
            source_text="Ayer caminé por el parque y compré fruta",
            audio_text="Ayer caminé por el parque y compré fruta.",
            phonetic="/aˈʝeɾ kamiˈne poɾ el ˈpaɾke i komˈpɾe ˈfɾuta/",
            accepted_answers=[
                "ayer caminé por el parque y compré fruta",
                "ayer camine por el parque y compre fruta",
            ],
        ),
        ex_tt(
            eid="es6_1_6",
            prompt_pt="Escreva em espanhol: \"Na semana passada escrevi um e-mail\"",
            prompt_en="Write in Spanish: \"Last week I wrote an email\"",
            source_text="Na semana passada escrevi um e-mail",
            accepted_answers=[
                "La semana pasada escribí un correo",
                "La semana pasada escribí un correo electrónico",
                "La semana pasada yo escribí un correo",
                "La semana pasada escribí un email",
            ],
            hint_pt="Escrever = escribir; e-mail = correo.",
            hint_en="Use escribir -> escribí and correo.",
        ),
    ],
)

u6_l2 = lesson(
    lid="es_u6_l2",
    title_pt="Verbos Irregulares",
    title_en="Irregular Verbs",
    icon="spark",
    xp_reward=35,
    vocab_items=[
        vocab(
            word="Fui",
            translation="Fui (ir / ser)",
            phonetic="/ˈfwi/",
            example_sentence="El domingo fui a la playa con amigos.",
            example_translation="No domingo fui à praia com amigos.",
        ),
        vocab(
            word="Hice",
            translation="Fiz (hacer)",
            phonetic="/ˈise/",
            example_sentence="Ayer hice la cena para todos.",
            example_translation="Ontem fiz o jantar para todos.",
        ),
        vocab(
            word="Tuve",
            translation="Tive (tener)",
            phonetic="/ˈtuβe/",
            example_sentence="Tuve que salir temprano del trabajo.",
            example_translation="Tive que sair cedo do trabalho.",
        ),
        vocab(
            word="Dije",
            translation="Disse (decir)",
            phonetic="/ˈdixe/",
            example_sentence="Le dije la verdad desde el principio.",
            example_translation="Disse a verdade a ele desde o início.",
        ),
        vocab(
            word="Estuve",
            translation="Estive (estar)",
            phonetic="/esˈtuβe/",
            example_sentence="Estuve en Buenos Aires tres días.",
            example_translation="Estive em Buenos Aires por três dias.",
        ),
        vocab(
            word="Pude",
            translation="Pude / Consegui (poder)",
            phonetic="/ˈpuðe/",
            example_sentence="Por fin pude terminar el libro.",
            example_translation="Por fim consegui terminar o livro.",
        ),
    ],
    exercises=[
        ex_mp(
            eid="es6_2_1",
            prompt_pt="Combine cada verbo irregular no Pretérito Indefinido com seu significado:",
            prompt_en="Match each irregular Preterite verb with its meaning:",
            pairs=[
                ("Fui", "Fui"),
                ("Hice", "Fiz"),
                ("Tuve", "Tive"),
                ("Dije", "Disse"),
                ("Pude", "Pude / Consegui"),
            ],
        ),
        ex_fb(
            eid="es6_2_2",
            prompt_pt="Complete com a forma correta de 'hacer' para 'él/ella':",
            prompt_en="Complete with the right 'hacer' form for 'él/ella':",
            source_text="Carlos ___ una paella increíble el sábado.",
            audio_text="Carlos hizo una paella increíble el sábado.",
            options=["hizo", "hice", "hacía"],
            correct_answer="hizo",
            explanation_pt="Na 3ª pessoa do singular, o 'c' de 'hacer' vira 'z' antes do 'o': 'hizo' (sem acento!).",
            explanation_en="In the 3rd person singular, 'hacer' changes c -> z before o: 'hizo' (no accent!).",
        ),
        ex_wb(
            eid="es6_2_3",
            prompt_pt="Monte em espanhol: \"Ontem não pude ir ao cinema\"",
            prompt_en="Build in Spanish: \"Yesterday I couldn't go to the movies\"",
            source_text="Ontem não pude ir ao cinema",
            audio_text="Ayer no pude ir al cine.",
            word_bank=["Ayer", "no", "pude", "ir", "al", "cine", "fui", "hice", "en"],
            accepted_answers=["Ayer no pude ir al cine", "Ayer no pude ir al cine."],
        ),
        ex_dl(
            eid="es6_2_4",
            prompt_pt="Responda à pergunta sobre seu sábado:",
            prompt_en="Answer the question about your Saturday:",
            speaker_name="Claire",
            speaker_voice_id=2,
            source_text="¿Qué hiciste el sábado por la tarde?",
            audio_text="¿Qué hiciste el sábado por la tarde?",
            reply_prefix="Tú:",
            options=[
                "Fui al mercado y después tuve una reunión familiar.",
                "Mañana caminaré al trabajo a las ocho.",
                "Compré estas tallas en la farmacia.",
            ],
            correct_answer="Fui al mercado y después tuve una reunión familiar.",
        ),
        ex_lt(
            eid="es6_2_5",
            prompt_pt="Ouça e digite a frase com verbos irregulares:",
            prompt_en="Listen and type the sentence with irregular verbs:",
            audio_text="Estuve en casa porque tuve mucho trabajo",
            accepted_answers=[
                "Estuve en casa porque tuve mucho trabajo",
                "Estuve en casa porque tuve mucho trabajo.",
            ],
        ),
        ex_sp(
            eid="es6_2_6",
            prompt_pt="Fale em voz alta:",
            prompt_en="Speak aloud:",
            source_text="Le dije que el viaje fue fantástico",
            audio_text="Le dije que el viaje fue fantástico.",
            phonetic="/le ˈdixe ke el ˈbjaxe ˈfwe fanˈtastiko/",
            accepted_answers=[
                "le dije que el viaje fue fantástico",
                "le dije que el viaje fue fantastico",
            ],
        ),
    ],
)

u6_l3 = lesson(
    lid="es_u6_l3",
    title_pt="Imperfecto vs Indefinido",
    title_en="Imperfect vs Preterite",
    icon="book",
    xp_reward=40,
    vocab_items=[
        vocab(
            word="Era",
            translation="Era (descrição/hábito)",
            phonetic="/ˈeɾa/",
            example_sentence="La casa de mis abuelos era muy luminosa.",
            example_translation="A casa dos meus avós era muito iluminada.",
        ),
        vocab(
            word="Fue",
            translation="Foi (evento concluído)",
            phonetic="/ˈfwe/",
            example_sentence="El concierto de anoche fue inolvidable.",
            example_translation="O show de ontem à noite foi inesquecível.",
        ),
        vocab(
            word="Hacía",
            translation="Fazia (clima/tempo)",
            phonetic="/aˈsia/",
            example_sentence="Hacía mucho viento cuando salimos.",
            example_translation="Fazia muito vento quando saímos.",
        ),
        vocab(
            word="De repente",
            translation="De repente",
            phonetic="/de reˈpente/",
            example_sentence="Todo estaba tranquilo y de repente empezó a llover.",
            example_translation="Tudo estava calmo e de repente começou a chover.",
        ),
        vocab(
            word="Cuando era niño",
            translation="Quando eu era criança",
            phonetic="/ˈkwando ˈeɾa ˈniɲo/",
            example_sentence="Cuando era niño, iba en bicicleta al colegio.",
            example_translation="Quando era criança, ia de bicicleta para a escola.",
        ),
        vocab(
            word="Siempre",
            translation="Sempre",
            phonetic="/ˈsjempɾe/",
            example_sentence="Los domingos siempre desayunábamos juntos.",
            example_translation="Aos domingos sempre tomávamos café juntos.",
        ),
    ],
    exercises=[
        ex_mc(
            eid="es6_3_1",
            prompt_pt="Qual tempo verbal descreve o cenário e o clima no passado?",
            prompt_en="Which verb form describes background scenery and weather in the past?",
            source_text="___ mucho sol cuando llegamos a la playa.",
            options=[
                ("Hacía", "sun"),
                ("Hizo", "clock"),
                ("Haría", "spark"),
                ("Hace", "compass"),
            ],
            correct_answer="Hacía",
            audio_text="Hacía mucho sol cuando llegamos a la playa.",
            explanation_pt="Clima e cenário em andamento usam o Imperfecto ('hacía'); a ação pontual usa Indefinido ('llegamos').",
            explanation_en="Ongoing weather/scenery takes the Imperfect ('hacía'), while the punctual action uses Preterite ('llegamos').",
        ),
        ex_fb(
            eid="es6_3_2",
            prompt_pt="Complete contrastando hábito passado e ação pontual:",
            prompt_en="Complete contrasting a past habit and a single event:",
            source_text="Cuando era joven, ___ mucho al fútbol, pero ayer solo vi el partido.",
            audio_text="Cuando era joven, jugaba mucho al fútbol, pero ayer solo vi el partido.",
            options=["jugaba", "jugué", "juego"],
            correct_answer="jugaba",
            explanation_pt="Hábito recorrente na juventude pede Imperfecto: 'jugaba'.",
            explanation_en="Repeated past habit takes the Imperfect: 'jugaba'.",
        ),
        ex_wb(
            eid="es6_3_3",
            prompt_pt="Monte em espanhol: \"A festa foi incrível\"",
            prompt_en="Build in Spanish: \"The party was amazing\"",
            source_text="A festa foi incrível",
            audio_text="La fiesta fue increíble.",
            word_bank=["La", "fiesta", "fue", "increíble", "era", "tuvo", "fui"],
            accepted_answers=["La fiesta fue increíble", "La fiesta fue increíble."],
            explanation_pt="Para avaliar um evento já terminado como um todo, usamos o Indefinido 'fue'.",
            explanation_en="To evaluate a completed event as a whole, use Preterite 'fue'.",
        ),
        ex_ls(
            eid="es6_3_4",
            prompt_pt="Ouça e identifique a combinação correta dos fatos:",
            prompt_en="Listen and choose the accurate summary of events:",
            audio_text="Dormía profundamente cuando sonó mi teléfono a las seis.",
            options=[
                "Estava dormindo quando o telefone tocou às seis",
                "Dormiu tarde e esqueceu o telefone em casa",
                "Acordou às seis para caminhar na praia",
            ],
            correct_answer="Estava dormindo quando o telefone tocou às seis",
            explanation_pt="Ação contínua de fundo ('dormía') interrompida por ação pontual ('sonó').",
            explanation_en="Background action ('dormía') interrupted by a sudden event ('sonó').",
        ),
        ex_dl(
            eid="es6_3_5",
            prompt_pt="Responda à pergunta sobre a infância:",
            prompt_en="Reply to the question about childhood:",
            speaker_name="Leo",
            speaker_voice_id=5,
            source_text="¿Dónde pasabas las vacaciones cuando eras pequeño?",
            audio_text="¿Dónde pasabas las vacaciones cuando eras pequeño?",
            reply_prefix="Tú:",
            options=[
                "Siempre íbamos a la casa de mis abuelos cerca del mar.",
                "Ayer compré dos entradas para el concierto.",
                "Mañana haré la presentación con el equipo.",
            ],
            correct_answer="Siempre íbamos a la casa de mis abuelos cerca del mar.",
        ),
        ex_tt(
            eid="es6_3_6",
            prompt_pt="Escreva em espanhol: \"De repente começou a chover\"",
            prompt_en="Write in Spanish: \"Suddenly it started to rain\"",
            source_text="De repente começou a chover",
            accepted_answers=[
                "De repente empezó a llover",
                "De repente empezó a llover.",
                "De repente comenzó a llover",
                "De repente comenzó a llover.",
            ],
            hint_pt="Começar = empezar (empezó) ou comenzar (comenzó).",
            hint_en="Use empezó a llover or comenzó a llover.",
        ),
    ],
)

u6_l4 = lesson(
    lid="es_u6_l4",
    title_pt="Relatando Viagens & Fim de Semana",
    title_en="Travel & Weekend Stories",
    icon="compass",
    xp_reward=40,
    vocab_items=[
        vocab(
            word="El fin de semana",
            translation="O fim de semana",
            phonetic="/el ˈfin de seˈmana/",
            example_sentence="El fin de semana escapamos a la montaña.",
            example_translation="No fim de semana fomos para a montanha.",
        ),
        vocab(
            word="Sacar fotos",
            translation="Tirar fotos",
            phonetic="/saˈkaɾ ˈfotos/",
            example_sentence="Saqué muchísimas fotos de la catedral.",
            example_translation="Tirei muitíssimas fotos da catedral.",
        ),
        vocab(
            word="Alojarse",
            translation="Hospedar-se",
            phonetic="/aloˈxaɾse/",
            example_sentence="Nos alojamos en un hotel histórico.",
            example_translation="Nós nos hospedamos em um hotel histórico.",
        ),
        vocab(
            word="Perder el tren",
            translation="Perder o trem",
            phonetic="/peɾˈðeɾ el ˈtɾen/",
            example_sentence="Llegamos tarde y perdimos el tren de las ocho.",
            example_translation="Chegamos atrasados e perdemos o trem das oito.",
        ),
        vocab(
            word="Pasarlo bien",
            translation="Divertir-se / Aproveitar bem",
            phonetic="/paˈsaɾlo ˈbjen/",
            example_sentence="¡Lo pasamos muy bien en Sevilla!",
            example_translation="Aproveitamos muito em Sevilha!",
        ),
        vocab(
            word="Recuerdo",
            translation="Lembrança / Recordação",
            phonetic="/reˈkweɾðo/",
            example_sentence="Tengo muy buenos recuerdos de aquel viaje.",
            example_translation="Tenho ótimas lembranças daquela viagem.",
        ),
    ],
    exercises=[
        ex_mp(
            eid="es6_4_1",
            prompt_pt="Combine as expressões de viagem no passado:",
            prompt_en="Match the travel expressions:",
            pairs=[
                ("Sacar fotos", "Tirar fotos"),
                ("Alojarse", "Hospedar-se"),
                ("Perder el tren", "Perder o trem"),
                ("Pasarlo bien", "Divertir-se"),
                ("Recuerdo", "Lembrança"),
            ],
        ),
        ex_fb(
            eid="es6_4_2",
            prompt_pt="Complete o relato de viagem:",
            prompt_en="Complete the travel story:",
            source_text="Nos ___ en un hostal muy tranquilo cerca de la plaza.",
            audio_text="Nos alojamos en un hostal muy tranquilo cerca de la plaza.",
            options=["alojamos", "sacamos", "perdimos"],
            correct_answer="alojamos",
        ),
        ex_wb(
            eid="es6_4_3",
            prompt_pt="Monte em espanhol: \"Nós nos divertimos muito no fim de semana\"",
            prompt_en="Build in Spanish: \"We had a great time over the weekend\"",
            source_text="Nós nos divertimos muito no fim de semana",
            audio_text="Lo pasamos muy bien el fin de semana.",
            word_bank=["Lo", "pasamos", "muy", "bien", "el", "fin", "de", "semana", "tarde", "fue"],
            accepted_answers=[
                "Lo pasamos muy bien el fin de semana",
                "Lo pasamos muy bien el fin de semana.",
            ],
            hint_pt="Use a expressão idiomática 'Lo pasamos muy bien...'",
            hint_en="Use the idiom 'Lo pasamos muy bien...'",
        ),
        ex_ls(
            eid="es6_4_4",
            prompt_pt="Ouça e escolha o imprevisto da viagem:",
            prompt_en="Listen and choose what went wrong on the trip:",
            audio_text="Corrimos hacia el andén, pero por desgracia perdimos el último tren.",
            options=[
                "Eles perderam o último trem apesar de correr",
                "O trem saiu com trinta minutos de atraso",
                "Eles tiraram fotos na plataforma certa",
            ],
            correct_answer="Eles perderam o último trem apesar de correr",
        ),
        ex_lt(
            eid="es6_4_5",
            prompt_pt="Ouça e digite o que a viajante fez:",
            prompt_en="Listen and type what the traveler did:",
            audio_text="Saqué muchas fotos del barrio antiguo",
            accepted_answers=[
                "Saqué muchas fotos del barrio antiguo",
                "Saqué muchas fotos del barrio antiguo.",
            ],
            explanation_pt="Atenção ortográfica: 'sacar' no pretérito 'yo' troca 'c' por 'qu' -> 'saqué'.",
            explanation_en="Spelling note: in the 'yo' preterite, 'sacar' changes c -> qu -> 'saqué'.",
        ),
        ex_sp(
            eid="es6_4_6",
            prompt_pt="Conte em voz alta onde se hospedou:",
            prompt_en="Say aloud where you stayed:",
            source_text="Nos alojamos cerca de la estación central",
            audio_text="Nos alojamos cerca de la estación central.",
            phonetic="/nos aloˈxamos ˈseɾka ðe la estaˈsjon senˈtɾal/",
            accepted_answers=[
                "nos alojamos cerca de la estación central",
                "nos alojamos cerca de la estacion central",
            ],
        ),
    ],
)

u6_l5 = lesson(
    lid="es_u6_l5",
    title_pt="Revisão do Passado (A2)",
    title_en="Past Tense Review (A2)",
    kind="review",
    icon="trophy",
    xp_reward=45,
    vocab_items=[
        vocab(
            word="Anteayer",
            translation="Anteontem",
            phonetic="/anteaˈʝeɾ/",
            example_sentence="Anteayer volví de mi viaje por el norte.",
            example_translation="Anteontem voltei da minha viagem pelo norte.",
        ),
        vocab(
            word="Mientras",
            translation="Enquanto",
            phonetic="/ˈmjentɾas/",
            example_sentence="Mientras yo cocinaba, Leo puso la mesa.",
            example_translation="Enquanto eu cozinhava, Leo pôs a mesa.",
        ),
        vocab(
            word="Por suerte",
            translation="Por sorte",
            phonetic="/poɾ ˈsweɾte/",
            example_sentence="Por suerte encontramos una mesa libre.",
            example_translation="Por sorte encontramos uma mesa livre.",
        ),
        vocab(
            word="Volver",
            translation="Voltar",
            phonetic="/bolˈβeɾ/",
            example_sentence="Volvimos a casa el domingo por la noche.",
            example_translation="Voltamos para casa no domingo à noite.",
        ),
        vocab(
            word="Contar",
            translation="Contar (uma história)",
            phonetic="/konˈtaɾ/",
            example_sentence="Mi abuela nos contó una historia divertida.",
            example_translation="Minha avó nos contou uma história divertida.",
        ),
    ],
    exercises=[
        ex_dl(
            eid="es6_5_1",
            prompt_pt="Complete o diálogo sobre o fim de semana:",
            prompt_en="Complete the weekend conversation:",
            speaker_name="Maya",
            speaker_voice_id=1,
            source_text="¡Hola! Te vi muy contento en las fotos. ¿Qué tal tu viaje?",
            audio_text="¡Hola! Te vi muy contento en las fotos. ¿Qué tal tu viaje?",
            reply_prefix="Tú:",
            options=[
                "¡Fue genial! El tiempo estaba perfecto y lo pasamos muy bien.",
                "Quiero probarme esa camisa azul con descuento.",
                "Espero que llegues temprano a la reunión de mañana.",
            ],
            correct_answer="¡Fue genial! El tiempo estaba perfecto y lo pasamos muy bien.",
        ),
        ex_fb(
            eid="es6_5_2",
            prompt_pt="Complete com Imperfecto e Indefinido combinados:",
            prompt_en="Complete combining Imperfect and Preterite:",
            source_text="Mientras nosotros ___ por la plaza, empezó a sonar música en vivo.",
            audio_text="Mientras nosotros paseábamos por la plaza, empezó a sonar música en vivo.",
            options=["paseábamos", "paseamos", "pasearemos"],
            correct_answer="paseábamos",
        ),
        ex_wb(
            eid="es6_5_3",
            prompt_pt="Monte em espanhol: \"Anteontem fui ao teatro e gostei muito\"",
            prompt_en="Build in Spanish: \"The day before yesterday I went to the theater and liked it a lot\"",
            source_text="Anteontem fui ao teatro e gostei muito",
            audio_text="Anteayer fui al teatro y me gustó mucho.",
            word_bank=["Anteayer", "fui", "al", "teatro", "y", "me", "gustó", "mucho", "era", "tuve"],
            accepted_answers=[
                "Anteayer fui al teatro y me gustó mucho",
                "Anteayer fui al teatro y me gustó mucho.",
            ],
        ),
        ex_ls(
            eid="es6_5_4",
            prompt_pt="Ouça o relato e escolha o que aconteceu por sorte:",
            prompt_en="Listen to the story and pick what happened by luck:",
            audio_text="Llegamos tarde a la estación, pero por suerte el tren todavía no había salido.",
            options=[
                "O trem ainda não tinha partido quando chegaram",
                "Eles perderam o último trem e pegaram um táxi",
                "Eles compraram passagens erradas para domingo",
            ],
            correct_answer="O trem ainda não tinha partido quando chegaram",
        ),
        ex_lt(
            eid="es6_5_5",
            prompt_pt="Ouça e escreva a frase com verbo irregular:",
            prompt_en="Listen and type the sentence with an irregular verb:",
            audio_text="El domingo no hice nada y descansé mucho",
            accepted_answers=[
                "El domingo no hice nada y descansé mucho",
                "El domingo no hice nada y descansé mucho.",
            ],
        ),
        ex_sp(
            eid="es6_5_6",
            prompt_pt="Fale sobre uma lembrança da infância:",
            prompt_en="Speak about a childhood memory:",
            source_text="Cuando era niño, siempre jugaba en el parque",
            audio_text="Cuando era niño, siempre jugaba en el parque.",
            phonetic="/ˈkwando ˈeɾa ˈniɲo ˈsjempɾe xuˈɣaβa en el ˈpaɾke/",
            accepted_answers=[
                "cuando era niño siempre jugaba en el parque",
                "cuando era nino siempre jugaba en el parque",
            ],
        ),
        ex_tt(
            eid="es6_5_7",
            prompt_pt="Escreva em espanhol: \"O que você fez ontem?\"",
            prompt_en="Write in Spanish: \"What did you do yesterday?\"",
            source_text="O que você fez ontem?",
            accepted_answers=[
                "¿Qué hiciste ayer?",
                "Qué hiciste ayer",
                "¿Qué hizo usted ayer?",
            ],
        ),
    ],
)

u6_story = story(
    sid="es_story_6",
    title_pt="Un Sábado en Barcelona",
    title_en="A Saturday in Barcelona",
    subtitle_pt="Leo conta para Claire tudo o que viveu em um sábado cheio de surpresas.",
    subtitle_en="Leo tells Claire all about a Saturday full of surprises in Barcelona.",
    icon="compass",
    duration_min=4,
    xp_reward=40,
    lines=[
        story_nar(
            sid="es_s6_1",
            text="Es lunes por la mañana. Claire y Leo toman café juntos y hablan del fin de semana.",
            translation_pt="É segunda-feira de manhã. Claire e Leo tomam café juntos e falam do fim de semana.",
            translation_en="It is Monday morning. Claire and Leo drink coffee together and talk about the weekend.",
            voice_id=0,
        ),
        story_dlg(
            sid="es_s6_2",
            speaker="Claire",
            avatar="avatar_claire",
            text="¡Hola, Leo! ¿Qué hiciste el sábado en Barcelona? Te vi muy desconectado.",
            translation_pt="Oi, Leo! O que você fez no sábado em Barcelona? Vi que ficou bem desconectado.",
            translation_en="Hi, Leo! What did you do on Saturday in Barcelona? You were offline all day.",
        ),
        story_dlg(
            sid="es_s6_3",
            speaker="Leo",
            avatar="avatar_leo",
            text="¡Fue un día increíble! Por la mañana hacía mucho sol y el cielo estaba despejado.",
            translation_pt="Foi um dia incrível! De manhã fazia muito sol e o céu estava limpo.",
            translation_en="It was an amazing day! In the morning it was very sunny and the sky was clear.",
        ),
        story_dlg(
            sid="es_s6_4",
            speaker="Leo",
            avatar="avatar_leo",
            text="Fui temprano al Parque Güell, caminé por los jardines y saqué decenas de fotos.",
            translation_pt="Fui cedo ao Parque Güell, caminhei pelos jardins e tirei dezenas de fotos.",
            translation_en="I went to Park Güell early, walked through the gardens, and took dozens of photos.",
        ),
        story_q(
            sid="es_s6_q1",
            question_pt="Como estava o tempo na manhã de sábado quando Leo foi ao parque?",
            question_en="What was the weather like on Saturday morning when Leo went to the park?",
            options=[
                "Estava chovendo forte desde cedo",
                "Fazia muito sol e o céu estava limpo",
                "Estava frio e com muita neblina",
            ],
            correct_index=1,
        ),
        story_dlg(
            sid="es_s6_5",
            speaker="Claire",
            avatar="avatar_claire",
            text="Qué maravilla. ¿Y qué hiciste después de almorzar?",
            translation_pt="Que maravilha. E o que você fez depois de almoçar?",
            translation_en="How wonderful. And what did you do after lunch?",
        ),
        story_dlg(
            sid="es_s6_6",
            speaker="Leo",
            avatar="avatar_leo",
            text="Mientras caminaba hacia la playa, de repente empezó a llover y tuve que buscar refugio.",
            translation_pt="Enquanto eu caminhava até a praia, de repente começou a chover e tive que procurar abrigo.",
            translation_en="While I was walking toward the beach, it suddenly started raining and I had to find shelter.",
        ),
        story_dlg(
            sid="es_s6_7",
            speaker="Claire",
            avatar="avatar_claire",
            text="¿En serio? ¿Y adónde fuiste para escapar de la lluvia?",
            translation_pt="Sério? E para onde você foi para escapar da chuva?",
            translation_en="Really? And where did you go to get out of the rain?",
        ),
        story_dlg(
            sid="es_s6_8",
            speaker="Leo",
            avatar="avatar_leo",
            text="Entré en una librería pequeña y me encontré con un viejo amigo del colegio. ¡Hablamos tres horas!",
            translation_pt="Entrei em uma livraria pequena e encontrei um velho amigo da escola. Conversamos por três horas!",
            translation_en="I stepped into a small bookshop and ran into an old school friend. We talked for three hours!",
        ),
        story_dlg(
            sid="es_s6_9",
            speaker="Claire",
            avatar="avatar_claire",
            text="¡Qué suerte tuviste! Eso convierte cualquier lluvia en un gran plan.",
            translation_pt="Que sorte você teve! Isso transforma qualquer chuva em um ótimo programa.",
            translation_en="How lucky you were! That turns any rainstorm into a great plan.",
        ),
        story_nar(
            sid="es_s6_10",
            text="Al final, la lluvia se convirtió en el mejor recuerdo de todo el viaje de Leo.",
            translation_pt="No fim, a chuva se tornou a melhor lembrança de toda a viagem de Leo.",
            translation_en="In the end, the rain became the best memory of Leo's entire trip.",
            voice_id=0,
        ),
        story_q(
            sid="es_s6_q2",
            question_pt="Por que a chuva acabou trazendo uma boa surpresa para Leo?",
            question_en="Why did the rain end up bringing Leo a nice surprise?",
            options=[
                "Ele encontrou um amigo da escola em uma livraria e conversaram por horas",
                "Ele conseguiu pegar o último trem para Madri",
                "Ele ganhou um ingresso grátis para o estádio",
            ],
            correct_index=0,
        ),
        story_match(
            sid="es_s6_match",
            pairs=[
                ("Hacía sol", "Fazia sol"),
                ("Saqué fotos", "Tirei fotos"),
                ("De repente", "De repente"),
                ("Tuve que", "Tive que"),
                ("Recuerdo", "Lembrança"),
            ],
        ),
    ],
)

u6 = unit(
    uid="es_u6",
    number=6,
    section=SECTION_2,
    section_title_pt=SECTION_2_TITLE_PT,
    section_title_en=SECTION_2_TITLE_EN,
    cefr=CEFR_A2,
    title_pt="Pretérito, Memórias & Fim de Semana",
    title_en="Past Tense, Memories & Weekends",
    subtitle_pt="Conte o passado com verbos regulares, irregulares e contraste entre Imperfecto e Indefinido.",
    subtitle_en="Narrate the past using regular and irregular preterite verbs and Imperfect vs Preterite.",
    theme_color="#7C3AED",
    chest_id="es_u6_chest",
    guidebook=u6_guidebook,
    story=u6_story,
    lessons=[u6_l1, u6_l2, u6_l3, u6_l4, u6_l5],
)


# ---------------------------------------------------------------------------
# Unit 7: Trabalho, Saúde & Tecnologia (B1)
# ---------------------------------------------------------------------------

u7_guidebook = guidebook(
    overview_pt=(
        "No nível B1, você passa a lidar com situações profissionais e de saúde em "
        "espanhol: negociar prazos, conduzir reuniões virtuais, destacar competências em "
        "entrevistas, descrever sintomas no consultório e dar conselhos de bem-estar."
    ),
    overview_en=(
        "At B1 level, you handle workplace and health scenarios in Spanish: negotiating "
        "deadlines, running video meetings, presenting strengths in job interviews, "
        "explaining symptoms to a doctor, and giving well-being advice."
    ),
    tips=[
        tip(
            title_pt="Vocabulário de trabalho e falsos cognatos de escritório",
            title_en="Workplace vocabulary and office false friends",
            body_pt=(
                "Em espanhol, 'la oficina' é o escritório (oficina mecânica é 'el taller'), "
                "'el sueldo' é salário e 'el plazo' é prazo. Cuidado também com 'despedir' "
                "(demitir) vs 'despedirse' (despedir-se). Em chamadas de vídeo, diga "
                "'compartir pantalla' (compartilhar tela) e 'estás en silencio' (está no mudo)."
            ),
            body_en=(
                "In Spanish, 'la oficina' is an office (a repair shop is 'el taller'), 'el sueldo' "
                "is salary, and 'el plazo' is deadline. Note 'despedir' (to fire) vs 'despedirse' "
                "(to say goodbye). On video calls, use 'compartir pantalla' and 'estás en silencio'."
            ),
        ),
        tip(
            title_pt="Sintomas com o verbo 'doler' ('Me duele' vs 'Me duelen')",
            title_en="Expressing pain with 'doler' ('Me duele' vs 'Me duelen')",
            body_pt=(
                "Assim como 'gustar', 'doler' concorda com a parte do corpo que dói e usa artigo "
                "definido em vez de possessivo: 'Me duele la cabeza' (singular) e 'Me duelen "
                "los oídos' (plural). Outra opção comum é 'Tengo dolor de cabeza / garganta'."
            ),
            body_en=(
                "Like 'gustar', 'doler' agrees with the aching body part and takes a definite "
                "article rather than 'mi': 'Me duele la cabeza' (singular) vs 'Me duelen los "
                "oídos' (plural). You can also say 'Tengo dolor de cabeza / garganta'."
            ),
        ),
        tip(
            title_pt="Conselhos educados com 'deberías' e 'tendrías que'",
            title_en="Polite advice with 'deberías' and 'tendrías que'",
            body_pt=(
                "Para dar recomendações sem soar autoritário, use o condicional 'deberías + "
                "infinitivo' ('Deberías descansar más') ou 'te recomiendo + infinitivo' "
                "('Te recomiendo apagar la pantalla una hora antes de dormir')."
            ),
            body_en=(
                "To give advice politely without sounding bossy, use conditional 'deberías + "
                "infinitive' ('Deberías descansar más') or 'te recomiendo + infinitive'."
            ),
        ),
    ],
    key_phrases=[
        phrase(
            target="¿Podemos aplazar el plazo hasta el viernes?",
            phonetic="/poˈðemos aplaˈsaɾ el ˈplaso ˈasta el ˈbjeɾnes/",
            translation_pt="Podemos adiar o prazo até sexta-feira?",
            translation_en="Can we push the deadline back to Friday?",
        ),
        phrase(
            target="Perdona, creo que estás en silencio en la llamada.",
            phonetic="/peɾˈðona ˈkɾeo ke esˈtas en siˈlensjo en la ʎaˈmaða/",
            translation_pt="Desculpe, acho que você está no mudo na chamada.",
            translation_en="Sorry, I think you are on mute on the call.",
        ),
        phrase(
            target="Tengo experiencia liderando equipos remotos.",
            phonetic="/ˈteŋɡo ekspeˈɾjensja liðeˈɾando eˈkipos reˈmotos/",
            translation_pt="Tenho experiência liderando equipes remotas.",
            translation_en="I have experience leading remote teams.",
        ),
        phrase(
            target="Me duele mucho la garganta y tengo fiebre.",
            phonetic="/me ˈdwele ˈmutʃo la ɣaɾˈɣanta i ˈteŋɡo ˈfjeβɾe/",
            translation_pt="Minha garganta dói muito e estou com febre.",
            translation_en="My throat hurts a lot and I have a fever.",
        ),
        phrase(
            target="La doctora me dio una receta para la farmacia.",
            phonetic="/la dokˈtoɾa me ˈdjo ˈuna reˈseta ˈpaɾa la faɾˈmasja/",
            translation_pt="A médica me deu uma receita para a farmácia.",
            translation_en="The doctor gave me a prescription for the pharmacy.",
        ),
        phrase(
            target="Deberías descansar la vista cada hora frente a la pantalla.",
            phonetic="/deβeˈɾias deskanˈsaɾ la ˈβista ˈkaða ˈoɾa ˈfɾente a la panˈtaʎa/",
            translation_pt="Você deveria descansar a vista a cada hora diante da tela.",
            translation_en="You should rest your eyes every hour in front of the screen.",
        ),
    ],
)

u7_l1 = lesson(
    lid="es_u7_l1",
    title_pt="Reuniões & Prazos",
    title_en="Meetings & Deadlines",
    icon="mic_studio",
    xp_reward=40,
    vocab_items=[
        vocab(
            word="Plazo",
            translation="Prazo",
            phonetic="/ˈplaso/",
            example_sentence="El plazo de entrega vence el jueves.",
            example_translation="O prazo de entrega vence na quinta-feira.",
        ),
        vocab(
            word="Reunión",
            translation="Reunião",
            phonetic="/reuˈnjon/",
            example_sentence="Tenemos una reunión de equipo a las diez.",
            example_translation="Temos uma reunião de equipe às dez.",
        ),
        vocab(
            word="Informe",
            translation="Relatório",
            phonetic="/inˈfoɾme/",
            example_sentence="Ya envié el informe mensual por correo.",
            example_translation="Já enviei o relatório mensal por e-mail.",
        ),
        vocab(
            word="Compartir pantalla",
            translation="Compartilhar tela",
            phonetic="/kompaɾˈtiɾ panˈtaʎa/",
            example_sentence="¿Puedes compartir pantalla para ver los datos?",
            example_translation="Você pode compartilhar a tela para vermos os dados?",
        ),
        vocab(
            word="Aplazar",
            translation="Adiar",
            phonetic="/aplaˈsaɾ/",
            example_sentence="Tuvimos que aplazar la llamada para mañana.",
            example_translation="Tivemos que adiar a chamada para amanhã.",
        ),
        vocab(
            word="Conexión",
            translation="Conexão",
            phonetic="/konekˈsjon/",
            example_sentence="Mi conexión a internet está un poco lenta.",
            example_translation="Minha conexão à internet está um pouco lenta.",
        ),
    ],
    exercises=[
        ex_mc(
            eid="es7_1_1",
            prompt_pt="O que significa \"compartir pantalla\" durante uma videochamada?",
            prompt_en="What does \"compartir pantalla\" mean during a video call?",
            source_text="Compartir pantalla",
            audio_text="¿Puedes compartir pantalla?",
            options=[
                ("Compartilhar a tela", "mic_studio"),
                ("Silenciar o microfone", "sorry"),
                ("Adiar o prazo final", "clock"),
                ("Imprimir o relatório", "book"),
            ],
            correct_answer="Compartilhar a tela",
        ),
        ex_fb(
            eid="es7_1_2",
            prompt_pt="Complete o pedido sobre a entrega do projeto:",
            prompt_en="Complete the request about the project delivery:",
            source_text="El cliente pidió más cambios; necesitamos ampliar el ___ dos días.",
            audio_text="El cliente pidió más cambios; necesitamos ampliar el plazo dos días.",
            options=["plazo", "recibo", "sueldo"],
            correct_answer="plazo",
        ),
        ex_wb(
            eid="es7_1_3",
            prompt_pt="Monte em espanhol: \"Podemos adiar a reunião?\"",
            prompt_en="Build in Spanish: \"Can we postpone the meeting?\"",
            source_text="Podemos adiar a reunião?",
            audio_text="¿Podemos aplazar la reunión?",
            word_bank=["Podemos", "aplazar", "la", "reunión", "el", "informe", "plazo"],
            accepted_answers=["Podemos aplazar la reunión", "¿Podemos aplazar la reunión?"],
        ),
        ex_ls(
            eid="es7_1_4",
            prompt_pt="Ouça a colega na reunião e identifique o problema técnico:",
            prompt_en="Listen to your colleague and identify the technical issue:",
            audio_text="Perdona, se congeló tu imagen y tienes el micrófono en silencio.",
            options=[
                "A imagem travou e o microfone está no mudo",
                "O relatório foi enviado para o cliente errado",
                "A reunião foi cancelada por falta de luz",
            ],
            correct_answer="A imagem travou e o microfone está no mudo",
        ),
        ex_dl(
            eid="es7_1_5",
            prompt_pt="Responda à gerente durante a chamada:",
            prompt_en="Reply to the manager during the call:",
            speaker_name="Jefa",
            speaker_voice_id=2,
            source_text="¿Tendrás listo el informe antes del mediodía?",
            audio_text="¿Tendrás listo el informe antes del mediodía?",
            reply_prefix="Tú:",
            options=[
                "Sí, te lo envío por correo a las once y media.",
                "Me duele mucho la garganta desde ayer.",
                "Compré estas manzanas en el mercado local.",
            ],
            correct_answer="Sí, te lo envío por correo a las once y media.",
        ),
        ex_sp(
            eid="es7_1_6",
            prompt_pt="Diga em espanhol na reunião:",
            prompt_en="Say in Spanish during the meeting:",
            source_text="Voy a compartir mi pantalla ahora",
            audio_text="Voy a compartir mi pantalla ahora.",
            phonetic="/ˈboi a kompaɾˈtiɾ mi panˈtaʎa aˈoɾa/",
            accepted_answers=["voy a compartir mi pantalla ahora"],
        ),
    ],
)

u7_l2 = lesson(
    lid="es_u7_l2",
    title_pt="Entrevistas & Carreira",
    title_en="Interviews & Career",
    icon="id_card",
    xp_reward=40,
    vocab_items=[
        vocab(
            word="Entrevista",
            translation="Entrevista",
            phonetic="/entɾeˈβista/",
            example_sentence="Mañana tengo una entrevista de trabajo.",
            example_translation="Amanhã tenho uma entrevista de emprego.",
        ),
        vocab(
            word="Currículum",
            translation="Currículo",
            phonetic="/kuˈrikulum/",
            example_sentence="Actualicé mi currículum antes de postularme.",
            example_translation="Atualizei meu currículo antes de me candidatar.",
        ),
        vocab(
            word="Sueldo",
            translation="Salário",
            phonetic="/ˈsweldo/",
            example_sentence="El puesto ofrece un sueldo competitivo.",
            example_translation="A vaga oferece um salário competitivo.",
        ),
        vocab(
            word="Habilidad",
            translation="Habilidade / Competência",
            phonetic="/aβiliˈðað/",
            example_sentence="Mi mayor habilidad es resolver problemas rápido.",
            example_translation="Minha maior habilidade é resolver problemas rápido.",
        ),
        vocab(
            word="Trabajo en equipo",
            translation="Trabalho em equipe",
            phonetic="/tɾaˈβaxo en eˈkipo/",
            example_sentence="Valoramos mucho el trabajo en equipo.",
            example_translation="Valorizamos muito o trabalho em equipe.",
        ),
        vocab(
            word="Contratar",
            translation="Contratar",
            phonetic="/kontɾaˈtaɾ/",
            example_sentence="La empresa quiere contratar a dos diseñadores.",
            example_translation="A empresa quer contratar dois designers.",
        ),
    ],
    exercises=[
        ex_mp(
            eid="es7_2_1",
            prompt_pt="Combine os termos de carreira com a tradução:",
            prompt_en="Match the career terms with their translation:",
            pairs=[
                ("Sueldo", "Salário"),
                ("Currículum", "Currículo"),
                ("Habilidad", "Habilidade"),
                ("Contratar", "Contratar"),
                ("Entrevista", "Entrevista"),
            ],
        ),
        ex_fb(
            eid="es7_2_2",
            prompt_pt="Complete a resposta na entrevista de emprego:",
            prompt_en="Complete the job interview answer:",
            source_text="Tengo cuatro años de ___ en atención al cliente.",
            audio_text="Tengo cuatro años de experiencia en atención al cliente.",
            options=["experiencia", "fiebre", "propina"],
            correct_answer="experiencia",
        ),
        ex_wb(
            eid="es7_2_3",
            prompt_pt="Monte em espanhol: \"Gosto muito do trabalho em equipe\"",
            prompt_en="Build in Spanish: \"I really like teamwork\"",
            source_text="Gosto muito do trabalho em equipe",
            audio_text="Me gusta mucho el trabajo en equipo.",
            word_bank=["Me", "gusta", "mucho", "el", "trabajo", "en", "equipo", "sueldo", "plazo"],
            accepted_answers=[
                "Me gusta mucho el trabajo en equipo",
                "Me gusta mucho el trabajo en equipo.",
            ],
        ),
        ex_lt(
            eid="es7_2_4",
            prompt_pt="Ouça e digite o anúncio da recrutadora:",
            prompt_en="Listen and type the recruiter's message:",
            audio_text="Por favor envía tu currículum actualizado",
            accepted_answers=[
                "Por favor envía tu currículum actualizado",
                "Por favor envía tu currículum actualizado.",
                "Por favor, envía tu currículum actualizado.",
            ],
        ),
        ex_dl(
            eid="es7_2_5",
            prompt_pt="Responda ao entrevistador:",
            prompt_en="Reply to the interviewer:",
            speaker_name="Entrevistador",
            speaker_voice_id=7,
            source_text="¿Por qué te interesa trabajar en nuestra empresa?",
            audio_text="¿Por qué te interesa trabajar en nuestra empresa?",
            reply_prefix="Tú:",
            options=[
                "Admiro sus proyectos y puedo aportar mi experiencia técnica.",
                "Ayer perdí el último tren en la estación.",
                "No necesito bolsa porque traje la mía.",
            ],
            correct_answer="Admiro sus proyectos y puedo aportar mi experiencia técnica.",
        ),
        ex_tt(
            eid="es7_2_6",
            prompt_pt="Escreva em espanhol: \"Amanhã tenho uma entrevista\"",
            prompt_en="Write in Spanish: \"Tomorrow I have an interview\"",
            source_text="Amanhã tenho uma entrevista",
            accepted_answers=[
                "Mañana tengo una entrevista",
                "Mañana tengo una entrevista.",
                "Yo mañana tengo una entrevista",
            ],
        ),
    ],
)

u7_l3 = lesson(
    lid="es_u7_l3",
    title_pt="Consultório & Sintomas",
    title_en="Clinic & Symptoms",
    icon="heart_emblem",
    xp_reward=40,
    vocab_items=[
        vocab(
            word="Dolor de cabeza",
            translation="Dor de cabeça",
            phonetic="/doˈloɾ ðe kaˈβesa/",
            example_sentence="Tengo un fuerte dolor de cabeza desde ayer.",
            example_translation="Estou com uma dor de cabeça forte desde ontem.",
        ),
        vocab(
            word="Receta",
            translation="Receita (médica)",
            phonetic="/reˈseta/",
            example_sentence="Necesito una receta para comprar este medicamento.",
            example_translation="Preciso de uma receita para comprar este remédio.",
        ),
        vocab(
            word="Fiebre",
            translation="Febre",
            phonetic="/ˈfjeβɾe/",
            example_sentence="El niño tiene un poco de fiebre.",
            example_translation="A criança está com um pouco de febre.",
        ),
        vocab(
            word="Garganta",
            translation="Garganta",
            phonetic="/ɡaɾˈɣanta/",
            example_sentence="Me duele la garganta al tragar.",
            example_translation="Minha garganta dói ao engolir.",
        ),
        vocab(
            word="Pastilla",
            translation="Comprimido",
            phonetic="/pasˈtiʎa/",
            example_sentence="Toma una pastilla cada ocho horas.",
            example_translation="Tome um comprimido a cada oito horas.",
        ),
        vocab(
            word="Cita médica",
            translation="Consulta médica",
            phonetic="/ˈsita ˈmeðika/",
            example_sentence="Pedí una cita médica para las cuatro.",
            example_translation="Marquei uma consulta médica para as quatro.",
        ),
    ],
    exercises=[
        ex_mc(
            eid="es7_3_1",
            prompt_pt="Qual é a forma natural em espanhol para dizer 'Meus pés doem'?",
            prompt_en="What is the natural Spanish way to say 'My feet hurt'?",
            source_text="Meus pés doem",
            options=[
                ("Me duelen los pies", "heart_emblem"),
                ("Me duele mis pies", "warning"),
                ("Yo duelo los pies", "sorry"),
                ("Tengo duele de pies", "clock"),
            ],
            correct_answer="Me duelen los pies",
            audio_text="Me duelen los pies.",
            explanation_pt="Como 'los pies' está no plural, o verbo fica 'duelen' e usa-se o artigo 'los' em vez de 'mis'.",
            explanation_en="Because 'los pies' is plural, use 'duelen' and the article 'los' instead of 'mis'.",
        ),
        ex_fb(
            eid="es7_3_2",
            prompt_pt="Complete a orientação da médica:",
            prompt_en="Complete the doctor's instruction:",
            source_text="Aquí tiene la ___ para la farmacia; tome una pastilla después de cenar.",
            audio_text="Aquí tiene la receta para la farmacia; tome una pastilla después de cenar.",
            options=["receta", "reunión", "talla"],
            correct_answer="receta",
        ),
        ex_wb(
            eid="es7_3_3",
            prompt_pt="Monte em espanhol: \"Estou com dor de cabeça\"",
            prompt_en="Build in Spanish: \"I have a headache\"",
            source_text="Estou com dor de cabeça",
            audio_text="Tengo dolor de cabeza.",
            word_bank=["Tengo", "dolor", "de", "cabeza", "fiebre", "receta", "me"],
            accepted_answers=[
                "Tengo dolor de cabeza",
                "Tengo dolor de cabeza.",
                "Me duele la cabeza",
            ],
        ),
        ex_ls(
            eid="es7_3_4",
            prompt_pt="Ouça o paciente e marque quais são os sintomas:",
            prompt_en="Listen to the patient and pick his symptoms:",
            audio_text="Desde anoche tengo fiebre y me duele mucho la garganta.",
            options=[
                "Está com febre e dor de garganta desde ontem à noite",
                "Torceu o tornozelo correndo no parque",
                "Precisa remarcar a entrevista para terça-feira",
            ],
            correct_answer="Está com febre e dor de garganta desde ontem à noite",
        ),
        ex_sp(
            eid="es7_3_5",
            prompt_pt="Diga à médica o que está doendo:",
            prompt_en="Tell the doctor what hurts:",
            source_text="Me duele la garganta desde ayer",
            audio_text="Me duele la garganta desde ayer.",
            phonetic="/me ˈdwele la ɣaɾˈɣanta ˈdesde aˈʝeɾ/",
            accepted_answers=["me duele la garganta desde ayer"],
        ),
        ex_tt(
            eid="es7_3_6",
            prompt_pt="Escreva em espanhol: \"Marquei uma consulta médica para amanhã\"",
            prompt_en="Write in Spanish: \"I booked a doctor's appointment for tomorrow\"",
            source_text="Marquei uma consulta médica para amanhã",
            accepted_answers=[
                "Pedí una cita médica para mañana",
                "Pedí una cita médica para mañana.",
                "Tengo una cita médica para mañana",
                "Reservé una cita médica para mañana",
            ],
            hint_pt="Consulta médica = cita médica.",
            hint_en="Doctor's appointment = cita médica.",
        ),
    ],
)

u7_l4 = lesson(
    lid="es_u7_l4",
    title_pt="Bem-Estar & Conselhos",
    title_en="Well-being & Advice",
    icon="plant",
    xp_reward=40,
    vocab_items=[
        vocab(
            word="Deberías",
            translation="Você deveria",
            phonetic="/deβeˈɾias/",
            example_sentence="Deberías dormir al menos siete horas.",
            example_translation="Você deveria dormir pelo menos sete horas.",
        ),
        vocab(
            word="Descansar",
            translation="Descansar",
            phonetic="/deskanˈsaɾ/",
            example_sentence="Necesito descansar después de tantas reuniones.",
            example_translation="Preciso descansar depois de tantas reuniões.",
        ),
        vocab(
            word="Estrés",
            translation="Estresse",
            phonetic="/esˈtɾes/",
            example_sentence="Caminar al aire libre reduce el estrés.",
            example_translation="Caminhar ao ar livre reduz o estresse.",
        ),
        vocab(
            word="Equilibrio",
            translation="Equilíbrio",
            phonetic="/ekiˈliβɾjo/",
            example_sentence="Busco un mejor equilibrio entre trabajo y vida personal.",
            example_translation="Busco um melhor equilíbrio entre trabalho e vida pessoal.",
        ),
        vocab(
            word="Apagar la pantalla",
            translation="Desligar a tela",
            phonetic="/apaˈɣaɾ la panˈtaʎa/",
            example_sentence="Intenta apagar la pantalla antes de acostarte.",
            example_translation="Tente desligar a tela antes de se deitar.",
        ),
        vocab(
            word="Hábito saludable",
            translation="Hábito saudável",
            phonetic="/ˈaβito saluˈðaβle/",
            example_sentence="Beber agua es un hábito saludable muy fácil.",
            example_translation="Beber água é um hábito saudável muito fácil.",
        ),
    ],
    exercises=[
        ex_mp(
            eid="es7_4_1",
            prompt_pt="Combine as palavras de bem-estar:",
            prompt_en="Match the well-being words:",
            pairs=[
                ("Deberías", "Você deveria"),
                ("Descansar", "Descansar"),
                ("Estrés", "Estresse"),
                ("Equilibrio", "Equilíbrio"),
                ("Hábito saludable", "Hábito saudável"),
            ],
        ),
        ex_dl(
            eid="es7_4_2",
            prompt_pt="Dê um bom conselho para o amigo cansado:",
            prompt_en="Give good advice to your tired friend:",
            speaker_name="Tom",
            speaker_voice_id=7,
            source_text="Llevo diez horas mirando el ordenador y me duelen los ojos.",
            audio_text="Llevo diez horas mirando el ordenador y me duelen los ojos.",
            reply_prefix="Tú:",
            options=[
                "Deberías apagar la pantalla y descansar un rato.",
                "Deberías pedir la cuenta sin picante.",
                "Fui al mercado y compré medio kilo de fresas.",
            ],
            correct_answer="Deberías apagar la pantalla y descansar un rato.",
        ),
        ex_fb(
            eid="es7_4_3",
            prompt_pt="Complete o conselho sobre saúde digital:",
            prompt_en="Complete the digital health tip:",
            source_text="Para dormir mejor, ___ dejar el móvil fuera del dormitorio.",
            audio_text="Para dormir mejor, deberías dejar el móvil fuera del dormitorio.",
            options=["deberías", "tuviste", "dolías"],
            correct_answer="deberías",
        ),
        ex_wb(
            eid="es7_4_4",
            prompt_pt="Monte em espanhol: \"Você deveria beber mais água\"",
            prompt_en="Build in Spanish: \"You should drink more water\"",
            source_text="Você deveria beber mais água",
            audio_text="Deberías beber más agua.",
            word_bank=["Deberías", "beber", "más", "agua", "descansar", "leche", "sin"],
            accepted_answers=[
                "Deberías beber más agua",
                "Deberías beber más agua.",
                "Tú deberías beber más agua",
            ],
        ),
        ex_lt(
            eid="es7_4_5",
            prompt_pt="Ouça e digite a recomendação de saúde:",
            prompt_en="Listen and type the health recommendation:",
            audio_text="Caminar veinte minutos al día reduce el estrés",
            accepted_answers=[
                "Caminar veinte minutos al día reduce el estrés",
                "Caminar veinte minutos al día reduce el estrés.",
            ],
        ),
        ex_sp(
            eid="es7_4_6",
            prompt_pt="Pratique dar um conselho gentil:",
            prompt_en="Practice giving gentle advice:",
            source_text="Deberías descansar un poco más este fin de semana",
            audio_text="Deberías descansar un poco más este fin de semana.",
            phonetic="/deβeˈɾias deskanˈsaɾ um ˈpoko ˈmas ˈeste ˈfin de seˈmana/",
            accepted_answers=[
                "deberías descansar un poco más este fin de semana",
                "deberias descansar un poco mas este fin de semana",
            ],
        ),
    ],
)

u7_l5 = lesson(
    lid="es_u7_l5",
    title_pt="Revisão B1 Trabalho & Saúde",
    title_en="B1 Work & Health Review",
    kind="review",
    icon="trophy",
    xp_reward=50,
    vocab_items=[
        vocab(
            word="Adjuntar",
            translation="Anexar (arquivo)",
            phonetic="/adxunˈtaɾ/",
            example_sentence="Olvidé adjuntar el currículum al mensaje.",
            example_translation="Esqueci de anexar o currículo à mensagem.",
        ),
        vocab(
            word="Enfermero",
            translation="Enfermeiro",
            phonetic="/enfeɾˈmeɾo/",
            example_sentence="El enfermero me tomó la temperatura.",
            example_translation="O enfermeiro mediu minha temperatura.",
        ),
        vocab(
            word="Recuperarse",
            translation="Recuperar-se",
            phonetic="/rekupeˈɾaɾse/",
            example_sentence="Espero que te recuperes muy pronto.",
            example_translation="Espero que você se recupere bem rápido.",
        ),
        vocab(
            word="Prioridad",
            translation="Prioridade",
            phonetic="/pɾjoɾiˈðað/",
            example_sentence="La salud siempre es la primera prioridad.",
            example_translation="A saúde é sempre a primeira prioridade.",
        ),
        vocab(
            word="Videollamada",
            translation="Videochamada",
            phonetic="/biðeoʎaˈmaða/",
            example_sentence="La videollamada con el equipo duró treinta minutos.",
            example_translation="A videochamada com a equipe durou trinta minutos.",
        ),
    ],
    exercises=[
        ex_dl(
            eid="es7_5_1",
            prompt_pt="Responda à colega preocupada com seu projeto e sua saúde:",
            prompt_en="Reply to your colleague who is asking about your project and health:",
            speaker_name="Maya",
            speaker_voice_id=1,
            source_text="¿Cómo te sientes hoy? Si tienes fiebre, podemos aplazar la reunión.",
            audio_text="¿Cómo te sientes hoy? Si tienes fiebre, podemos aplazar la reunión.",
            reply_prefix="Tú:",
            options=[
                "Gracias, tengo un poco de dolor de cabeza; mejor la aplazamos a mañana.",
                "Busco unos pantalones de talla mediana con descuento.",
                "Ayer saqué fotos en la plaza del centro.",
            ],
            correct_answer="Gracias, tengo un poco de dolor de cabeza; mejor la aplazamos a mañana.",
        ),
        ex_fb(
            eid="es7_5_2",
            prompt_pt="Complete o e-mail profissional:",
            prompt_en="Complete the professional email:",
            source_text="Estimada Ana, le ___ el informe actualizado en este correo.",
            audio_text="Estimada Ana, le adjunto el informe actualizado en este correo.",
            options=["adjunto", "apago", "doler"],
            correct_answer="adjunto",
        ),
        ex_wb(
            eid="es7_5_3",
            prompt_pt="Monte em espanhol: \"Minhas costas doem depois do trabalho\"",
            prompt_en="Build in Spanish: \"My back hurts after work\"",
            source_text="Minhas costas doem depois do trabalho",
            audio_text="Me duele la espalda después del trabajo.",
            word_bank=["Me", "duele", "la", "espalda", "después", "del", "trabajo", "duelen", "sueldo"],
            accepted_answers=[
                "Me duele la espalda después del trabajo",
                "Me duele la espalda después del trabajo.",
            ],
        ),
        ex_ls(
            eid="es7_5_4",
            prompt_pt="Ouça e escolha o significado da frase:",
            prompt_en="Listen and choose the meaning of the sentence:",
            audio_text="Aunque la entrevista fue exigente, el sueldo y el horario eran excelentes.",
            options=[
                "Embora a entrevista tenha sido exigente, o salário e o horário eram ótimos",
                "A entrevista foi adiada por causa de uma falha na internet",
                "Ele recusou a vaga porque não gostava de trabalhar em equipe",
            ],
            correct_answer="Embora a entrevista tenha sido exigente, o salário e o horário eram ótimos",
        ),
        ex_lt(
            eid="es7_5_5",
            prompt_pt="Ouça e escreva a instrução sobre o arquivo:",
            prompt_en="Listen and type the file instruction:",
            audio_text="Por favor envía el informe antes del viernes",
            accepted_answers=[
                "Por favor envía el informe antes del viernes",
                "Por favor envía el informe antes del viernes.",
                "Por favor, envía el informe antes del viernes.",
            ],
        ),
        ex_sp(
            eid="es7_5_6",
            prompt_pt="Fale sobre suas prioridades:",
            prompt_en="Speak about your priorities:",
            source_text="Necesito un mejor equilibrio entre trabajo y salud",
            audio_text="Necesito un mejor equilibrio entre trabajo y salud.",
            phonetic="/neseˈsito um meˈxoɾ ekiˈliβɾjo ˈentɾe tɾaˈβaxo i saˈluð/",
            accepted_answers=["necesito un mejor equilibrio entre trabajo y salud"],
        ),
        ex_tt(
            eid="es7_5_7",
            prompt_pt="Escreva em espanhol: \"Você deveria tomar este comprimido com água\"",
            prompt_en="Write in Spanish: \"You should take this pill with water\"",
            source_text="Você deveria tomar este comprimido com água",
            accepted_answers=[
                "Deberías tomar esta pastilla con agua",
                "Deberías tomar esta pastilla con agua.",
                "Tú deberías tomar esta pastilla con agua",
                "Usted debería tomar esta pastilla con agua",
            ],
        ),
    ],
)

u7_story = story(
    sid="es_story_7",
    title_pt="La Presentación de Lunes",
    title_en="Monday's Presentation",
    subtitle_pt="Maya enfrenta dor de cabeça e um imprevisto técnico antes de uma reunião importante.",
    subtitle_en="Maya deals with a headache and a tech glitch before a big Monday meeting.",
    icon="mic_studio",
    duration_min=4,
    xp_reward=45,
    lines=[
        story_nar(
            sid="es_s7_1",
            text="Es domingo por la noche y Maya revisa los últimos gráficos para la reunión del lunes.",
            translation_pt="É domingo à noite e Maya revisa os últimos gráficos para a reunião de segunda-feira.",
            translation_en="It is Sunday night and Maya is reviewing the final charts for Monday's meeting.",
            voice_id=0,
        ),
        story_dlg(
            sid="es_s7_2",
            speaker="Maya",
            avatar="avatar_maya",
            text="Ay, no... Se me congeló la pantalla y llevo dos horas con un dolor de cabeza terrible.",
            translation_pt="Ai, não... Minha tela travou e estou há duas horas com uma dor de cabeça terrível.",
            translation_en="Oh no... My screen froze and I have had a terrible headache for two hours.",
        ),
        story_dlg(
            sid="es_s7_3",
            speaker="Leo",
            avatar="avatar_leo",
            text="Tranquila, Maya. ¿Guardaste una copia del informe en la nube antes del fallo?",
            translation_pt="Calma, Maya. Você salvou uma cópia do relatório na nuvem antes da falha?",
            translation_en="Take it easy, Maya. Did you save a copy of the report in the cloud before the glitch?",
        ),
        story_dlg(
            sid="es_s7_4",
            speaker="Maya",
            avatar="avatar_maya",
            text="Por suerte sí, pero todavía me falta adjuntar dos tablas de presupuesto.",
            translation_pt="Por sorte sim, mas ainda me falta anexar duas tabelas de orçamento.",
            translation_en="Luckily yes, but I still need to attach two budget tables.",
        ),
        story_q(
            sid="es_s7_q1",
            question_pt="Que problema duplo Maya enfrentou na noite de domingo?",
            question_en="What double problem did Maya face on Sunday night?",
            options=[
                "A tela travou e ela estava com uma dor de cabeça forte",
                "Ela perdeu o voo e esqueceu o passaporte no táxi",
                "O cliente cancelou o contrato sem aviso prévio",
            ],
            correct_index=0,
        ),
        story_dlg(
            sid="es_s7_5",
            speaker="Leo",
            avatar="avatar_leo",
            text="Escúchame: te ayudo a subir esas tablas mañana a las ocho. Ahora deberías apagar la pantalla.",
            translation_pt="Me escute: eu te ajudo a subir essas tabelas amanhã às oito. Agora você deveria desligar a tela.",
            translation_en="Listen to me: I'll help you upload those tables tomorrow at eight. Right now you should turn off the screen.",
        ),
        story_dlg(
            sid="es_s7_6",
            speaker="Maya",
            avatar="avatar_maya",
            text="Tienes razón. Me voy a preparar un té y tomar una pastilla para descansar bien.",
            translation_pt="Você tem razão. Vou preparar um chá e tomar um comprimido para descansar bem.",
            translation_en="You're right. I'll make some tea and take a pill so I can get good rest.",
        ),
        story_nar(
            sid="es_s7_7",
            text="El lunes por la mañana, Maya se siente mucho mejor y comparte su pantalla sin ningún error.",
            translation_pt="Na segunda-feira de manhã, Maya se sente muito melhor e compartilha a tela sem nenhum erro.",
            translation_en="On Monday morning, Maya feels much better and shares her screen without a single glitch.",
            voice_id=0,
        ),
        story_dlg(
            sid="es_s7_8",
            speaker="Leo",
            avatar="avatar_leo",
            text="¡Excelente presentación, Maya! Cumplimos el plazo y la jefa quedó encantada.",
            translation_pt="Excelente apresentação, Maya! Cumprimos o prazo e a chefe ficou encantada.",
            translation_en="Great presentation, Maya! We met the deadline and the boss was thrilled.",
        ),
        story_dlg(
            sid="es_s7_9",
            speaker="Maya",
            avatar="avatar_maya",
            text="Gracias por recordarme que el descanso también es parte del trabajo en equipo.",
            translation_pt="Obrigada por me lembrar de que o descanso também faz parte do trabalho em equipe.",
            translation_en="Thanks for reminding me that rest is part of teamwork too.",
        ),
        story_dlg(
            sid="es_s7_10",
            speaker="Leo",
            avatar="avatar_leo",
            text="Siempre, Maya. Ahora celebremos con un café y sin pantallas por un rato.",
            translation_pt="Sempre, Maya. Agora vamos comemorar com um café e sem telas por um tempo.",
            translation_en="Anytime, Maya. Now let's celebrate with a coffee and no screens for a bit.",
        ),
        story_q(
            sid="es_s7_q2",
            question_pt="O que Leo sugeriu que Maya fizesse no domingo à noite?",
            question_en="What did Leo suggest Maya do on Sunday night?",
            options=[
                "Trabalhar até as três da manhã para terminar sozinha",
                "Adiar a reunião por duas semanas",
                "Desligar a tela e descansar, deixando as tabelas para a manhã",
            ],
            correct_index=2,
        ),
        story_match(
            sid="es_s7_match",
            pairs=[
                ("Pantalla", "Tela"),
                ("Dolor de cabeza", "Dor de cabeça"),
                ("Adjuntar", "Anexar"),
                ("Deberías", "Você deveria"),
                ("Plazo", "Prazo"),
            ],
        ),
    ],
)

u7 = unit(
    uid="es_u7",
    number=7,
    section=SECTION_3,
    section_title_pt=SECTION_3_TITLE_PT,
    section_title_en=SECTION_3_TITLE_EN,
    cefr=CEFR_B1,
    title_pt="Trabalho, Saúde & Tecnologia",
    title_en="Work, Health & Technology",
    subtitle_pt="Conduza reuniões, entrevistas, consultas médicas e dê conselhos de saúde e tecnologia.",
    subtitle_en="Handle meetings, interviews, clinic visits, and give health and tech advice.",
    theme_color="#0F766E",
    chest_id="es_u7_chest",
    guidebook=u7_guidebook,
    story=u7_story,
    lessons=[u7_l1, u7_l2, u7_l3, u7_l4, u7_l5],
)


# ---------------------------------------------------------------------------
# Unit 8: Subjuntivo, Debates & Cultura Hispânica (B1)
# ---------------------------------------------------------------------------

u8_guidebook = guidebook(
    overview_pt=(
        "Na unidade final B1, você desbloqueia o Presente do Subjuntivo para expressar "
        "desejos, recomendações e opiniões, domina o Condicional para planos e hipóteses "
        "e explora cinema, música e expressões do mundo ibero-americano."
    ),
    overview_en=(
        "In the final B1 unit, you unlock the Present Subjunctive for wishes, "
        "recommendations, and opinions, master the Conditional for future plans, and "
        "explore Ibero-American cinema, music, and regional expressions."
    ),
    tips=[
        tip(
            title_pt="Presente do Subjuntivo: vogais trocadas a partir de 'yo'",
            title_en="Present Subjunctive: swapped vowels from the 'yo' stem",
            body_pt=(
                "Parta da 1ª pessoa do presente ('yo') e troque a vogal temática: verbos -ar "
                "ganham -e ('hablo' -> 'hable, hables, hable'), e verbos -er/-ir ganham -a "
                "('vengo' -> 'venga'; 'tengo' -> 'tenga'). Guarde os irregulares essenciais: "
                "'ser' -> 'sea', 'ir' -> 'vaya', 'saber' -> 'sepa', 'estar' -> 'esté'."
            ),
            body_en=(
                "Start from the 'yo' present form and swap the theme vowel: -ar verbs take -e "
                "('hable'), while -er/-ir verbs take -a ('venga', 'tenga'). Memorize key "
                "irregulars: 'ser' -> 'sea', 'ir' -> 'vaya', 'saber' -> 'sepa', 'estar' -> 'esté'."
            ),
        ),
        tip(
            title_pt="Gatilhos de Subjuntivo: desejos, dúvidas e recomendações",
            title_en="Subjunctive triggers: wishes, doubts, and recommendations",
            body_pt=(
                "Use o subjuntivo após expressões de desejo ou conselho com mudança de sujeito: "
                "'Espero que vengas', 'Ojalá haga buen tiempo', 'Es importante que practiques', "
                "'Te recomiendo que veas esa película'. Sem mudança de sujeito, use o infinitivo: "
                "'Espero viajar pronto'."
            ),
            body_en=(
                "Use the subjunctive after wishes, impersonal judgments, and recommendations with "
                "a subject change: 'Espero que vengas', 'Ojalá haga buen tiempo', 'Es importante "
                "que practiques'. With the same subject, keep the infinitive: 'Espero viajar'."
            ),
        ),
        tip(
            title_pt="Condicional ('me gustaría') e cultura ibero-americana",
            title_en="Conditional ('me gustaría') and Ibero-American diversity",
            body_pt=(
                "O Condicional soma o infinitivo a -ía, -ías, -ía, -íamos, -ían ('me gustaría', "
                "'viajaría', 'podrías'). E celebre o espanhol plural: '¡qué padre!' (México), "
                "'¡qué chévere!' (Colômbia/Caribe) e '¡qué guay!' (Espanha) significam todos "
                "'que legal!'."
            ),
            body_en=(
                "The Conditional adds -ía endings to the infinitive ('me gustaría', 'viajaría'). "
                "Enjoy regional variety across the Hispanic world: '¡qué padre!' (Mexico), "
                "'¡qué chévere!' (Colombia/Caribbean), and '¡qué guay!' (Spain) all mean 'how cool!'."
            ),
        ),
    ],
    key_phrases=[
        phrase(
            target="Espero que vengas a la fiesta este sábado.",
            phonetic="/esˈpeɾo ke ˈβeŋɡas a la ˈfjesta ˈeste ˈsaβaðo/",
            translation_pt="Espero que você venha à festa neste sábado.",
            translation_en="I hope you come to the party this Saturday.",
        ),
        phrase(
            target="Ojalá tengamos buen tiempo durante el viaje.",
            phonetic="/oxaˈla teŋˈɡamos ˈbwen ˈtjempo ðuˈɾante el ˈbjaxe/",
            translation_pt="Tomara que tenhamos bom tempo durante a viagem.",
            translation_en="Hopefully we have good weather during the trip.",
        ),
        phrase(
            target="Es importante que escuches diferentes puntos de vista.",
            phonetic="/es impoɾˈtante ke esˈkutʃes difeˈɾentes ˈpuntos ðe ˈβista/",
            translation_pt="É importante que você escute diferentes pontos de vista.",
            translation_en="It is important that you listen to different points of view.",
        ),
        phrase(
            target="Me gustaría conocer varios países de Latinoamérica.",
            phonetic="/me ɣustaˈɾia konoˈseɾ ˈbaɾjos paˈises ðe latinoaˈmeɾika/",
            translation_pt="Eu gostaria de conhecer vários países da América Latina.",
            translation_en="I would like to visit several Latin American countries.",
        ),
        phrase(
            target="Te recomiendo que veas esta película argentina.",
            phonetic="/te rekoˈmjendo ke ˈβeas ˈesta peˈlikula aɾxenˈtina/",
            translation_pt="Eu recomendo que você assista a este filme argentino.",
            translation_en="I recommend that you watch this Argentine film.",
        ),
        phrase(
            target="¡Qué chévere que podamos viajar juntos este año!",
            phonetic="/ke ˈtʃeβeɾe ke poˈðamos bjaˈxaɾ ˈxuntos ˈeste ˈaɲo/",
            translation_pt="Que legal que possamos viajar juntos este ano!",
            translation_en="How awesome that we can travel together this year!",
        ),
    ],
)

u8_l1 = lesson(
    lid="es_u8_l1",
    title_pt="Presente do Subjuntivo",
    title_en="Present Subjunctive",
    icon="spark",
    xp_reward=40,
    vocab_items=[
        vocab(
            word="Espero que",
            translation="Espero que",
            phonetic="/esˈpeɾo ke/",
            example_sentence="Espero que disfrutes el concierto.",
            example_translation="Espero que você aproveite o show.",
        ),
        vocab(
            word="Vengas",
            translation="Venhas (subjuntivo de venir)",
            phonetic="/ˈbeŋɡas/",
            example_sentence="Quiero que vengas a cenar mañana.",
            example_translation="Quero que você venha jantar amanhã.",
        ),
        vocab(
            word="Tenga",
            translation="Tenha (subjuntivo de tener)",
            phonetic="/ˈteŋɡa/",
            example_sentence="Espero que Ana tenga suerte en la entrevista.",
            example_translation="Espero que Ana tenha sorte na entrevista.",
        ),
        vocab(
            word="Sepa",
            translation="Saiba (subjuntivo de saber)",
            phonetic="/ˈsepa/",
            example_sentence="No creo que él sepa la dirección exacta.",
            example_translation="Não acho que ele saiba o endereço exato.",
        ),
        vocab(
            word="Sea",
            translation="Seja (subjuntivo de ser)",
            phonetic="/ˈsea/",
            example_sentence="Busco un hotel que sea tranquilo y céntrico.",
            example_translation="Procuro um hotel que seja tranquilo e central.",
        ),
        vocab(
            word="Vaya",
            translation="Vá (subjuntivo de ir)",
            phonetic="/ˈbaʝa/",
            example_sentence="Es probable que vaya al cine hoy.",
            example_translation="É provável que eu vá ao cinema hoje.",
        ),
    ],
    exercises=[
        ex_mc(
            eid="es8_1_1",
            prompt_pt="Qual é o Presente do Subjuntivo de 'venir' para 'tú'?",
            prompt_en="What is the Present Subjunctive of 'venir' for 'tú'?",
            source_text="Espero que ___ pronto.",
            options=[
                ("vengas", "spark"),
                ("vienes", "clock"),
                ("viniste", "book"),
                ("vendrás", "compass"),
            ],
            correct_answer="vengas",
            audio_text="Espero que vengas pronto.",
            explanation_pt="Como no indicativo 'yo' é 'vengo', o subjuntivo usa a base 'veng-' + '-as': 'vengas'.",
            explanation_en="Since the 'yo' indicative is 'vengo', the subjunctive uses 'veng-' + '-as': 'vengas'.",
        ),
        ex_fb(
            eid="es8_1_2",
            prompt_pt="Complete com o subjuntivo irregular de 'saber':",
            prompt_en="Complete with the irregular subjunctive of 'saber':",
            source_text="Dudo que Marta ___ a qué hora empieza el festival.",
            audio_text="Dudo que Marta sepa a qué hora empieza el festival.",
            options=["sepa", "sabe", "sabía"],
            correct_answer="sepa",
            explanation_pt="'Saber' é irregular no subjuntivo: 'sepa, sepas, sepa...'.",
            explanation_en="'Saber' has an irregular subjunctive stem: 'sepa, sepas, sepa...'.",
        ),
        ex_wb(
            eid="es8_1_3",
            prompt_pt="Monte em espanhol: \"Espero que você venha amanhã\"",
            prompt_en="Build in Spanish: \"I hope you come tomorrow\"",
            source_text="Espero que você venha amanhã",
            audio_text="Espero que vengas mañana.",
            word_bank=["Espero", "que", "vengas", "mañana", "vienes", "ayer", "vaya"],
            accepted_answers=["Espero que vengas mañana", "Espero que vengas mañana."],
        ),
        ex_ls(
            eid="es8_1_4",
            prompt_pt="Ouça e escolha o sentido exato:",
            prompt_en="Listen and choose the exact meaning:",
            audio_text="Buscamos una ciudad que sea segura y tenga buen transporte.",
            options=[
                "Procuramos uma cidade que seja segura e tenha bom transporte",
                "Moramos em uma cidade muito segura e tranquila",
                "Visitamos uma cidade com transporte antigo",
            ],
            correct_answer="Procuramos uma cidade que seja segura e tenha bom transporte",
        ),
        ex_sp(
            eid="es8_1_5",
            prompt_pt="Deseje que um amigo tenha um bom dia:",
            prompt_en="Wish a friend a great day:",
            source_text="Espero que tengas un excelente día",
            audio_text="Espero que tengas un excelente día.",
            phonetic="/esˈpeɾo ke ˈteŋɡas un ekseˈlente ˈdia/",
            accepted_answers=[
                "espero que tengas un excelente día",
                "espero que tengas un excelente dia",
            ],
        ),
        ex_tt(
            eid="es8_1_6",
            prompt_pt="Escreva em espanhol: \"Espero que tudo esteja bem\"",
            prompt_en="Write in Spanish: \"I hope everything is fine\"",
            source_text="Espero que tudo esteja bem",
            accepted_answers=[
                "Espero que todo esté bien",
                "Espero que todo esté bien.",
                "Ojalá todo esté bien",
            ],
            hint_pt="Use Espero que todo + subjuntivo de estar (esté).",
            hint_en="Use Espero que todo + subjunctive of estar (esté).",
        ),
    ],
)

u8_l2 = lesson(
    lid="es_u8_l2",
    title_pt="Desejos & Recomendações",
    title_en="Wishes & Recommendations",
    icon="chat",
    xp_reward=40,
    vocab_items=[
        vocab(
            word="Ojalá",
            translation="Tomara que / Oxalá",
            phonetic="/oxaˈla/",
            example_sentence="¡Ojalá no llueva durante el concierto!",
            example_translation="Tomara que não chova durante o show!",
        ),
        vocab(
            word="Es importante que",
            translation="É importante que",
            phonetic="/es impoɾˈtante ke/",
            example_sentence="Es importante que practiques todos los días.",
            example_translation="É importante que você pratique todos os dias.",
        ),
        vocab(
            word="Te recomiendo que",
            translation="Recomendo que você",
            phonetic="/te rekoˈmjendo ke/",
            example_sentence="Te recomiendo que pruebes el ceviche.",
            example_translation="Recomendo que você experimente o ceviche.",
        ),
        vocab(
            word="Es necesario que",
            translation="É necessário que",
            phonetic="/es neseˈsaɾjo ke/",
            example_sentence="Es necesario que hablemos con claridad.",
            example_translation="É necessário que falemos com clareza.",
        ),
        vocab(
            word="Me alegra que",
            translation="Fico feliz que",
            phonetic="/me aˈleɣɾa ke/",
            example_sentence="Me alegra mucho que estés aquí hoy.",
            example_translation="Fico muito feliz que você esteja aqui hoje.",
        ),
        vocab(
            word="Dudo que",
            translation="Duvido que",
            phonetic="/ˈduðo ke/",
            example_sentence="Dudo que queden entradas en la taquilla.",
            example_translation="Duvido que restem ingressos na bilheteria.",
        ),
    ],
    exercises=[
        ex_mp(
            eid="es8_2_1",
            prompt_pt="Combine cada gatilho do subjuntivo com sua tradução:",
            prompt_en="Match each subjunctive trigger with its translation:",
            pairs=[
                ("Ojalá", "Tomara que"),
                ("Es importante que", "É importante que"),
                ("Te recomiendo que", "Recomendo que você"),
                ("Me alegra que", "Fico feliz que"),
                ("Dudo que", "Duvido que"),
            ],
        ),
        ex_dl(
            eid="es8_2_2",
            prompt_pt="Responda recomendando algo ao visitante:",
            prompt_en="Reply with a recommendation for the visitor:",
            speaker_name="Tom",
            speaker_voice_id=7,
            source_text="Es mi primera noche en Ciudad de México. ¿Qué me sugieres hacer?",
            audio_text="Es mi primera noche en Ciudad de México. ¿Qué me sugieres hacer?",
            reply_prefix="Tú:",
            options=[
                "Te recomiendo que visites el centro histórico y cenes tacos.",
                "Ayer compré una camisa azul en el probador.",
                "No puedo abrir el informe porque tengo fiebre.",
            ],
            correct_answer="Te recomiendo que visites el centro histórico y cenes tacos.",
        ),
        ex_fb(
            eid="es8_2_3",
            prompt_pt="Complete a expressão impessoal com o subjuntivo de 'leer':",
            prompt_en="Complete the impersonal expression with the subjunctive of 'leer':",
            source_text="Es importante que todos ___ las reglas antes de debatir.",
            audio_text="Es importante que todos lean las reglas antes de debatir.",
            options=["lean", "leen", "leían"],
            correct_answer="lean",
        ),
        ex_wb(
            eid="es8_2_4",
            prompt_pt="Monte em espanhol: \"Tomara que tenhamos bom tempo\"",
            prompt_en="Build in Spanish: \"Hopefully we have good weather\"",
            source_text="Tomara que tenhamos bom tempo",
            audio_text="Ojalá tengamos buen tiempo.",
            word_bank=["Ojalá", "tengamos", "buen", "tiempo", "tenemos", "malo", "que"],
            accepted_answers=[
                "Ojalá tengamos buen tiempo",
                "Ojalá tengamos buen tiempo.",
                "Ojalá que tengamos buen tiempo",
            ],
            explanation_pt="'Ojalá' sempre pede subjuntivo, e pode ser usado com ou sem 'que'.",
            explanation_en="'Ojalá' always triggers the subjunctive, with or without 'que'.",
        ),
        ex_lt(
            eid="es8_2_5",
            prompt_pt="Ouça e digite a recomendação:",
            prompt_en="Listen and type the recommendation:",
            audio_text="Te recomiendo que veas esta película",
            accepted_answers=[
                "Te recomiendo que veas esta película",
                "Te recomiendo que veas esta película.",
            ],
        ),
        ex_tt(
            eid="es8_2_6",
            prompt_pt="Escreva em espanhol: \"Fico feliz que você esteja aqui\"",
            prompt_en="Write in Spanish: \"I am glad you are here\"",
            source_text="Fico feliz que você esteja aqui",
            accepted_answers=[
                "Me alegra que estés aquí",
                "Me alegra que estés aquí.",
                "Me alegra mucho que estés aquí",
            ],
        ),
    ],
)

u8_l3 = lesson(
    lid="es_u8_l3",
    title_pt="Condicional & Planos Futuros",
    title_en="Conditional & Future Plans",
    icon="plane",
    xp_reward=40,
    vocab_items=[
        vocab(
            word="Me gustaría",
            translation="Eu gostaria",
            phonetic="/me ɣustaˈɾia/",
            example_sentence="Me gustaría aprender a tocar la guitarra.",
            example_translation="Eu gostaria de aprender a tocar violão.",
        ),
        vocab(
            word="Viajaría",
            translation="Eu viajaria",
            phonetic="/bjaxaˈɾia/",
            example_sentence="Con más tiempo libre, viajaría por los Andes.",
            example_translation="Com mais tempo livre, eu viajaria pelos Andes.",
        ),
        vocab(
            word="Podrías",
            translation="Você poderia",
            phonetic="/poˈðɾias/",
            example_sentence="¿Podrías explicarme esa expresión otra vez?",
            example_translation="Você poderia me explicar essa expressão outra vez?",
        ),
        vocab(
            word="Tendría",
            translation="Teria",
            phonetic="/tenˈdɾia/",
            example_sentence="Si viviera cerca, tendría menos estrés.",
            example_translation="Se morasse perto, teria menos estresse.",
        ),
        vocab(
            word="En tu lugar",
            translation="No seu lugar",
            phonetic="/en tu luˈɣaɾ/",
            example_sentence="Yo en tu lugar aceptaría la oferta.",
            example_translation="Eu, no seu lugar, aceitaria a proposta.",
        ),
        vocab(
            word="El año que viene",
            translation="No ano que vem",
            phonetic="/el ˈaɲo ke ˈβjene/",
            example_sentence="El año que viene pienso estudiar en Bogotá.",
            example_translation="No ano que vem pretendo estudar em Bogotá.",
        ),
    ],
    exercises=[
        ex_mc(
            eid="es8_3_1",
            prompt_pt="Qual frase expressa um desejo ou plano educado no Condicional?",
            prompt_en="Which sentence expresses a polite wish or plan in the Conditional?",
            source_text="Eu gostaria de morar um ano no exterior.",
            options=[
                ("Me gustaría vivir un año en el extranjero.", "plane"),
                ("Me gustó vivir un año en el extranjero.", "clock"),
                ("Me gusta que vivas en el extranjero.", "spark"),
                ("Vivía un año en el extranjero.", "book"),
            ],
            correct_answer="Me gustaría vivir un año en el extranjero.",
            audio_text="Me gustaría vivir un año en el extranjero.",
        ),
        ex_dl(
            eid="es8_3_2",
            prompt_pt="Responda sobre seus planos para o ano que vem:",
            prompt_en="Reply about your plans for next year:",
            speaker_name="Claire",
            speaker_voice_id=2,
            source_text="¿Adónde te gustaría viajar el año que viene?",
            audio_text="¿Adónde te gustaría viajar el año que viene?",
            reply_prefix="Tú:",
            options=[
                "Me gustaría recorrer Perú y probar su gastronomía.",
                "Ayer caminé por el mercado y compré plátanos.",
                "No tengo descuento en esta camisa mediana.",
            ],
            correct_answer="Me gustaría recorrer Perú y probar su gastronomía.",
        ),
        ex_fb(
            eid="es8_3_3",
            prompt_pt="Complete com a forma condicional irregular de 'tener':",
            prompt_en="Complete with the irregular conditional of 'tener':",
            source_text="En tu lugar, yo ___ mucha paciencia durante el debate.",
            audio_text="En tu lugar, yo tendría mucha paciencia durante el debate.",
            options=["tendría", "tengo", "tuve"],
            correct_answer="tendría",
            explanation_pt="O radical condicional de 'tener' é 'tendr-' + '-ía': 'tendría'.",
            explanation_en="The conditional stem of 'tener' is 'tendr-' + '-ía': 'tendría'.",
        ),
        ex_wb(
            eid="es8_3_4",
            prompt_pt="Monte em espanhol: \"No seu lugar, eu aceitaria\"",
            prompt_en="Build in Spanish: \"In your place, I would accept\"",
            source_text="No seu lugar, eu aceitaria",
            audio_text="En tu lugar, yo aceptaría.",
            word_bank=["En", "tu", "lugar", "yo", "aceptaría", "acepto", "su"],
            accepted_answers=[
                "En tu lugar yo aceptaría",
                "En tu lugar, yo aceptaría",
                "Yo en tu lugar aceptaría",
            ],
        ),
        ex_ls(
            eid="es8_3_5",
            prompt_pt="Ouça e identifique o plano futuro:",
            prompt_en="Listen and identify the future plan:",
            audio_text="El año que viene me encantaría trabajar desde casa y viajar más.",
            options=[
                "No ano que vem adoraria trabalhar de casa e viajar mais",
                "No ano passado trabalhou fora e quase não viajou",
                "Hoje prefere ir ao escritório de metrô",
            ],
            correct_answer="No ano que vem adoraria trabalhar de casa e viajar mais",
        ),
        ex_sp(
            eid="es8_3_6",
            prompt_pt="Pratique falar sobre um sonho futuro:",
            prompt_en="Practice speaking about a future dream:",
            source_text="Me gustaría hablar español con mucha fluidez",
            audio_text="Me gustaría hablar español con mucha fluidez.",
            phonetic="/me ɣustaˈɾia aˈβlaɾ espaˈɲol kon ˈmutʃa flwiˈðes/",
            accepted_answers=[
                "me gustaría hablar español con mucha fluidez",
                "me gustaria hablar espanol con mucha fluidez",
            ],
        ),
    ],
)

u8_l4 = lesson(
    lid="es_u8_l4",
    title_pt="Música, Cinema & Expressões",
    title_en="Music, Cinema & Expressions",
    icon="music",
    xp_reward=40,
    vocab_items=[
        vocab(
            word="Película",
            translation="Filme",
            phonetic="/peˈlikula/",
            example_sentence="Vimos una película chilena muy emocionante.",
            example_translation="Vimos um filme chileno muito emocionante.",
        ),
        vocab(
            word="Banda sonora",
            translation="Trilha sonora",
            phonetic="/ˈbanda soˈnoɾa/",
            example_sentence="La banda sonora mezcla guitarra y cumbia.",
            example_translation="A trilha sonora mistura violão e cúmbia.",
        ),
        vocab(
            word="¡Qué chévere!",
            translation="Que legal! (Colômbia / Caribe)",
            phonetic="/ˈke ˈtʃeβeɾe/",
            example_sentence="¡Qué chévere que hayas venido al concierto!",
            example_translation="Que legal que você veio ao show!",
        ),
        vocab(
            word="¡Qué padre!",
            translation="Que máximo! (México)",
            phonetic="/ˈke ˈpaðɾe/",
            example_sentence="¡Qué padre estuvo la exposición de arte!",
            example_translation="Foi muito massa a exposição de arte!",
        ),
        vocab(
            word="¡Qué guay!",
            translation="Que massa! (Espanha)",
            phonetic="/ˈke ˈɡwai/",
            example_sentence="¡Qué guay tu nueva guitarra acústica!",
            example_translation="Que massa seu novo violão!",
        ),
        vocab(
            word="Estreno",
            translation="Estreia",
            phonetic="/esˈtɾeno/",
            example_sentence="El estreno del documental es este viernes.",
            example_translation="A estreia do documentário é nesta sexta.",
        ),
    ],
    exercises=[
        ex_mp(
            eid="es8_4_1",
            prompt_pt="Combine as expressões culturais e termos artísticos:",
            prompt_en="Match the cultural expressions and arts vocabulary:",
            pairs=[
                ("Película", "Filme"),
                ("Banda sonora", "Trilha sonora"),
                ("Estreno", "Estreia"),
                ("¡Qué chévere!", "Que legal (Colômbia/Caribe)"),
                ("¡Qué padre!", "Que máximo (México)"),
            ],
        ),
        ex_mc(
            eid="es8_4_2",
            prompt_pt="Qual expressão coloquial é típica da Espanha para dizer 'que legal!'?",
            prompt_en="Which colloquial expression from Spain means 'how cool!'?",
            source_text="Que legal! (Espanha)",
            options=[
                ("¡Qué guay!", "music"),
                ("¡Sin picante!", "restaurant"),
                ("¡La cuenta!", "ticket"),
                ("¡En efectivo!", "gift_open"),
            ],
            correct_answer="¡Qué guay!",
            audio_text="¡Qué guay!",
        ),
        ex_fb(
            eid="es8_4_3",
            prompt_pt="Complete o comentário sobre o cinema:",
            prompt_en="Complete the comment about the movie:",
            source_text="No te pierdas el ___ de esa película colombiana mañana.",
            audio_text="No te pierdas el estreno de esa película colombiana mañana.",
            options=["estreno", "sueldo", "recibo"],
            correct_answer="estreno",
        ),
        ex_wb(
            eid="es8_4_4",
            prompt_pt="Monte em espanhol: \"Adorei a trilha sonora do filme\"",
            prompt_en="Build in Spanish: \"I loved the movie's soundtrack\"",
            source_text="Adorei a trilha sonora do filme",
            audio_text="Me encantó la banda sonora de la película.",
            word_bank=["Me", "encantó", "la", "banda", "sonora", "de", "la", "película", "el", "estreno"],
            accepted_answers=[
                "Me encantó la banda sonora de la película",
                "Me encantó la banda sonora de la película.",
            ],
        ),
        ex_ls(
            eid="es8_4_5",
            prompt_pt="Ouça o comentário cultural e escolha o sentido:",
            prompt_en="Listen to the cultural comment and choose its meaning:",
            audio_text="¡Qué chévere! La música en vivo estuvo llena de ritmo y alegría.",
            options=[
                "Que legal! A música ao vivo foi cheia de ritmo e alegria",
                "O filme começou atrasado porque falhou o áudio",
                "Eles compraram discos antigos no mercado local",
            ],
            correct_answer="Que legal! A música ao vivo foi cheia de ritmo e alegria",
        ),
        ex_sp(
            eid="es8_4_6",
            prompt_pt="Recomende um filme com entusiasmo:",
            prompt_en="Recommend a film enthusiastically:",
            source_text="La película tiene una banda sonora increíble",
            audio_text="La película tiene una banda sonora increíble.",
            phonetic="/la peˈlikula ˈtjene ˈuna ˈbanda soˈnoɾa iŋkɾeˈiβle/",
            accepted_answers=[
                "la película tiene una banda sonora increíble",
                "la pelicula tiene una banda sonora increible",
            ],
        ),
    ],
)

u8_l5 = lesson(
    lid="es_u8_l5",
    title_pt="Desafio Final B1",
    title_en="Final B1 Challenge",
    kind="review",
    icon="medal_gold",
    xp_reward=55,
    vocab_items=[
        vocab(
            word="Opinar",
            translation="Opinar / Dar opinião",
            phonetic="/opiˈnaɾ/",
            example_sentence="¿Qué opinas sobre este documental?",
            example_translation="O que você acha deste documentário?",
        ),
        vocab(
            word="Sin embargo",
            translation="No entanto / Porém",
            phonetic="/sin emˈbaɾɣo/",
            example_sentence="El debate fue largo; sin embargo, llegamos a un acuerdo.",
            example_translation="O debate foi longo; no entanto, chegamos a um acordo.",
        ),
        vocab(
            word="Por otro lado",
            translation="Por outro lado",
            phonetic="/poɾ ˈotɾo ˈlaðo/",
            example_sentence="Por otro lado, viajar en tren contamina menos.",
            example_translation="Por outro lado, viajar de trem polui menos.",
        ),
        vocab(
            word="Vale la pena",
            translation="Vale a pena",
            phonetic="/ˈbale la ˈpena/",
            example_sentence="Vale la pena visitar ese museo antiguo.",
            example_translation="Vale a pena visitar esse museu antigo.",
        ),
        vocab(
            word="Lograr",
            translation="Conseguir / Alcançar",
            phonetic="/loˈɣɾaɾ/",
            example_sentence="Con práctica constante vas a lograr tus metas.",
            example_translation="Com prática constante você vai alcançar suas metas.",
        ),
    ],
    exercises=[
        ex_dl(
            eid="es8_5_1",
            prompt_pt="Participe do debate cultural com argumentos B1:",
            prompt_en="Join the cultural debate using B1 arguments:",
            speaker_name="Maya",
            speaker_voice_id=1,
            source_text="¿Crees que vale la pena ir al festival de cine este fin de semana?",
            audio_text="¿Crees que vale la pena ir al festival de cine este fin de semana?",
            reply_prefix="Tú:",
            options=[
                "Sí, aunque haya mucha gente, espero que veamos películas geniales.",
                "Me duele la garganta y no traje la talla mediana.",
                "Pagué la cuenta con propina en efectivo.",
            ],
            correct_answer="Sí, aunque haya mucha gente, espero que veamos películas geniales.",
        ),
        ex_fb(
            eid="es8_5_2",
            prompt_pt="Complete conectando argumentos opostos:",
            prompt_en="Complete connecting contrasting arguments:",
            source_text="La serie tiene un ritmo lento; ___, la actuación es extraordinaria.",
            audio_text="La serie tiene un ritmo lento; sin embargo, la actuación es extraordinaria.",
            options=["sin embargo", "ojalá", "mientras"],
            correct_answer="sin embargo",
        ),
        ex_wb(
            eid="es8_5_3",
            prompt_pt="Monte em espanhol: \"É importante que todos opinem com respeito\"",
            prompt_en="Build in Spanish: \"It is important that everyone gives their opinion respectfully\"",
            source_text="É importante que todos opinem com respeito",
            audio_text="Es importante que todos opinen con respeto.",
            word_bank=["Es", "importante", "que", "todos", "opinen", "con", "respeto", "opinan", "sin"],
            accepted_answers=[
                "Es importante que todos opinen con respeto",
                "Es importante que todos opinen con respeto.",
            ],
        ),
        ex_ls(
            eid="es8_5_4",
            prompt_pt="Ouça e escolha a síntese da conversa:",
            prompt_en="Listen and choose the conversation summary:",
            audio_text="Ojalá podamos viajar por Sudamérica el año que viene y conocer la música local.",
            options=[
                "Desejam viajar pela América do Sul no ano que vem e conhecer a música local",
                "Voltaram ontem de viagem e perderam as malas no aeroporto",
                "Estão adiando a apresentação por causa de uma falha na tela",
            ],
            correct_answer="Desejam viajar pela América do Sul no ano que vem e conhecer a música local",
        ),
        ex_lt(
            eid="es8_5_5",
            prompt_pt="Ouça e digite a frase conclusiva:",
            prompt_en="Listen and type the closing sentence:",
            audio_text="Vale la pena aprender idiomas para descubrir otras culturas",
            accepted_answers=[
                "Vale la pena aprender idiomas para descubrir otras culturas",
                "Vale la pena aprender idiomas para descubrir otras culturas.",
            ],
        ),
        ex_sp(
            eid="es8_5_6",
            prompt_pt="Fale sobre seus objetivos em espanhol:",
            prompt_en="Speak about your goals in Spanish:",
            source_text="Espero que este curso me ayude a lograr mis metas",
            audio_text="Espero que este curso me ayude a lograr mis metas.",
            phonetic="/esˈpeɾo ke ˈeste ˈkuɾso me aˈʝuðe a loˈɣɾaɾ mis ˈmetas/",
            accepted_answers=["espero que este curso me ayude a lograr mis metas"],
        ),
        ex_tt(
            eid="es8_5_7",
            prompt_pt="Escreva em espanhol: \"Eu recomendaria que você escutasse esta banda\"",
            prompt_en="Write in Spanish: \"I would recommend that you listen to this band\"",
            source_text="Eu recomendaria que você escutasse esta banda",
            accepted_answers=[
                "Te recomendaría que escucharas esta banda",
                "Yo te recomendaría que escucharas esta banda",
                "Te recomiendo que escuches esta banda",
                "Recomendaría que escucharas esta banda",
            ],
        ),
    ],
)

u8_story = story(
    sid="es_story_8",
    title_pt="El Festival de Cine",
    title_en="The Film Festival",
    subtitle_pt="Claire, Tom e Maya se encontram em um festival ibero-americano e debatem sobre cinema e cultura.",
    subtitle_en="Claire, Tom, and Maya meet at an Ibero-American festival to debate film and culture.",
    icon="music",
    duration_min=5,
    xp_reward=50,
    lines=[
        story_nar(
            sid="es_s8_1",
            text="Es sábado por la noche frente al teatro principal, donde se celebra el Festival de Cine Iberoamericano.",
            translation_pt="É sábado à noite diante do teatro principal, onde acontece o Festival de Cinema Ibero-americano.",
            translation_en="It is Saturday night outside the main theater hosting the Ibero-American Film Festival.",
            voice_id=0,
        ),
        story_dlg(
            sid="es_s8_2",
            speaker="Claire",
            avatar="avatar_claire",
            text="¡Qué chévere ver la plaza tan llena! Espero que consigamos buenos asientos para el estreno.",
            translation_pt="Que legal ver a praça tão cheia! Espero que consigamos bons lugares para a estreia.",
            translation_en="How awesome to see the square so lively! I hope we get good seats for the premiere.",
        ),
        story_dlg(
            sid="es_s8_3",
            speaker="Tom",
            avatar="avatar_tom",
            text="Llegamos con tiempo, así que no te preocupes. Ojalá la película tenga subtítulos en español.",
            translation_pt="Chegamos com tempo, então não se preocupe. Tomara que o filme tenha legendas em espanhol.",
            translation_en="We arrived early, so don't worry. Hopefully the film has Spanish subtitles.",
        ),
        story_dlg(
            sid="es_s8_4",
            speaker="Maya",
            avatar="avatar_maya",
            text="Sí tiene. Además, te recomiendo que escuches con atención la banda sonora: mezcla bolero y jazz.",
            translation_pt="Tem sim. Além disso, recomendo que você escute com atenção a trilha sonora: mistura bolero e jazz.",
            translation_en="It does. Also, I recommend paying close attention to the soundtrack: it blends bolero and jazz.",
        ),
        story_q(
            sid="es_s8_q1",
            question_pt="O que Maya recomenda que Tom observe com atenção no filme?",
            question_en="What does Maya recommend Tom pay close attention to in the film?",
            options=[
                "A trilha sonora, que mistura bolero e jazz",
                "Os descontos da bilheteria",
                "As cenas gravadas em um aeroporto",
            ],
            correct_index=0,
        ),
        story_dlg(
            sid="es_s8_5",
            speaker="Claire",
            avatar="avatar_claire",
            text="¡Qué guay! Me gustaría dirigir un documental sobre música callejera en Latinoamérica el año que viene.",
            translation_pt="Que massa! Eu gostaria de dirigir um documentário sobre música de rua na América Latina no ano que vem.",
            translation_en="How cool! I would love to direct a documentary about street music in Latin America next year.",
        ),
        story_dlg(
            sid="es_s8_6",
            speaker="Tom",
            avatar="avatar_tom",
            text="¡Qué padre idea, Claire! Es importante que muestres historias reales de barrios locales.",
            translation_pt="Que ideia incrível, Claire! É importante que você mostre histórias reais de bairros locais.",
            translation_en="What a great idea, Claire! It is important that you show real stories from local neighborhoods.",
        ),
        story_q(
            sid="es_s8_q2",
            question_pt="Qual projeto futuro Claire gostaria de realizar no próximo ano?",
            question_en="What future project would Claire like to pursue next year?",
            options=[
                "Abrir uma loja de roupas em Madri",
                "Dirigir um documentário sobre música de rua na América Latina",
                "Trabalhar como gerente de uma empresa de tecnologia",
            ],
            correct_index=1,
        ),
        story_nar(
            sid="es_s8_7",
            text="Dos horas después, salen del cine comentando el final inesperado de la película.",
            translation_pt="Duas horas depois, saem do cinema comentando o final inesperado do filme.",
            translation_en="Two hours later, they leave the theater discussing the film's unexpected ending.",
            voice_id=0,
        ),
        story_dlg(
            sid="es_s8_8",
            speaker="Maya",
            avatar="avatar_maya",
            text="Al principio parecía un drama lento; sin embargo, la escena final fue brillante.",
            translation_pt="No início parecia um drama lento; no entanto, a cena final foi brilhante.",
            translation_en="At first it seemed like a slow drama; however, the final scene was brilliant.",
        ),
        story_dlg(
            sid="es_s8_9",
            speaker="Tom",
            avatar="avatar_tom",
            text="Estoy de acuerdo. Por otro lado, creo que vale la pena volver mañana para el debate con el director.",
            translation_pt="Concordo. Por outro lado, acho que vale a pena voltar amanhã para o debate com o diretor.",
            translation_en="I agree. On the other hand, I think it is worth coming back tomorrow for the Q&A with the director.",
        ),
        story_dlg(
            sid="es_s8_10",
            speaker="Claire",
            avatar="avatar_claire",
            text="¡Por supuesto! Espero que todos logremos mantener este hábito cultural cada mes.",
            translation_pt="Com certeza! Espero que todos consigamos manter este hábito cultural todo mês.",
            translation_en="Of course! I hope we all manage to keep up this cultural habit every month.",
        ),
        story_dlg(
            sid="es_s8_11",
            speaker="Maya",
            avatar="avatar_maya",
            text="Y si llueve mañana, tomamos un chocolate caliente después del debate.",
            translation_pt="E se chover amanhã, tomamos um chocolate quente depois do debate.",
            translation_en="And if it rains tomorrow, we can grab hot chocolate after the Q&A.",
        ),
        story_nar(
            sid="es_s8_12",
            text="Los tres regresan a casa inspirados por la música, el cine y sus nuevos planes en español.",
            translation_pt="Os três voltam para casa inspirados pela música, pelo cinema e por seus novos planos em espanhol.",
            translation_en="The three friends head home inspired by the music, the cinema, and their new plans in Spanish.",
            voice_id=0,
        ),
        story_q(
            sid="es_s8_q3",
            question_pt="O que os amigos decidem fazer no dia seguinte?",
            question_en="What do the friends agree to do the next day?",
            options=[
                "Voltar ao festival para o debate com o diretor",
                "Pegar o primeiro trem de volta para casa",
                "Almoçar rápido e cancelar o resto da programação",
            ],
            correct_index=0,
        ),
        story_match(
            sid="es_s8_match",
            pairs=[
                ("Estreno", "Estreia"),
                ("Banda sonora", "Trilha sonora"),
                ("Ojalá", "Tomara que"),
                ("Sin embargo", "No entanto"),
                ("Vale la pena", "Vale a pena"),
            ],
        ),
    ],
)

u8 = unit(
    uid="es_u8",
    number=8,
    section=SECTION_3,
    section_title_pt=SECTION_3_TITLE_PT,
    section_title_en=SECTION_3_TITLE_EN,
    cefr=CEFR_B1,
    title_pt="Subjuntivo, Debates & Cultura Hispânica",
    title_en="Subjunctive, Debates & Hispanic Culture",
    subtitle_pt="Use o presente do subjuntivo, o condicional e expressões culturais ibero-americanas.",
    subtitle_en="Use the present subjunctive, conditional, and Ibero-American cultural expressions.",
    theme_color="#9333EA",
    chest_id="es_u8_chest",
    guidebook=u8_guidebook,
    story=u8_story,
    lessons=[u8_l1, u8_l2, u8_l3, u8_l4, u8_l5],
)


UNITS = [u5, u6, u7, u8]
