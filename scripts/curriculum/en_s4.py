"""Section 4 (CEFR B2) of the OpenLingo English course (for Portuguese speakers).

Units 10-12:
  - en_u10: Opinions, Debates & Persuasion (Opiniões, Debates & Persuasão)
  - en_u11: Phrasal Verbs & Native Idioms (Phrasal Verbs & Expressões Nativas)
  - en_u12: Culture, Media & Mastery (Cultura, Mídia & Maestria)
"""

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

SECTION_NUM = 4
SECTION_TITLE_PT = "Seção 4: Fluência, Debates & Expressões"
SECTION_TITLE_EN = "Section 4: Fluency, Debates & Idioms"
CEFR_LEVEL = "B2"

# ---------------------------------------------------------------------------
# Unit 10: Opiniões, Debates & Persuasão
# ---------------------------------------------------------------------------

_u10_guidebook = guidebook(
    overview_pt=(
        "No nível B2, expressar opinião vai muito além de 'I think' ou 'I disagree'. "
        "Falantes fluentes contextualizam argumentos ('As far as I'm concerned', "
        "'On the one hand... on the other hand'), discordam com diplomacia "
        "('I see your point; however...'), conectam ideias com precisão ('Although', "
        "'Despite', 'Unless') e suavizam afirmações para persuadir sem soar ríspidos."
    ),
    overview_en=(
        "At B2, expressing opinions goes far beyond 'I think' or 'I disagree'. "
        "Fluent speakers frame arguments ('As far as I'm concerned', 'On the one hand... "
        "on the other hand'), disagree diplomatically ('I see your point; however...'), "
        "connect clauses accurately ('Although', 'Despite', 'Unless'), and hedge claims "
        "to persuade without sounding blunt."
    ),
    tips=[
        tip(
            title_pt="Equilibrando perspectivas com nuance",
            title_en="Balancing perspectives with nuance",
            body_pt=(
                "Evite repetir 'In my opinion' em toda frase. Alterne com 'As far as "
                "I'm concerned' (no que me diz respeito) e 'From my perspective'. Para "
                "mostrar os dois lados antes de concluir, use o par 'On the one hand... "
                "on the other hand...'."
            ),
            body_en=(
                "Avoid repeating 'In my opinion' in every turn. Vary with 'As far as "
                "I'm concerned' and 'From my perspective'. To weigh both sides before "
                "taking a stand, pair 'On the one hand...' with 'on the other hand...'."
            ),
        ),
        tip(
            title_pt="Armadilha gramatical: Although vs. Despite",
            title_en="Grammar trap: Although vs. Despite",
            body_pt=(
                "'Although' e 'Even though' exigem uma oração completa (sujeito + verbo): "
                "'Although it rained, we went out.' Já 'Despite' e 'In spite of' pedem "
                "substantivo, pronome ou verbo no gerúndio (-ing): 'Despite the rain...' "
                "ou 'Despite feeling tired...'. Nunca escreva 'Despite of'!"
            ),
            body_en=(
                "'Although' and 'Even though' require a full clause (subject + verb): "
                "'Although it rained, we went out.' By contrast, 'Despite' and "
                "'In spite of' take a noun, pronoun, or -ing gerund: 'Despite the rain...' "
                "or 'Despite feeling tired...'. Never write 'Despite of'!"
            ),
        ),
        tip(
            title_pt="Discordância diplomática e atenuação (Hedging)",
            title_en="Diplomatic disagreement and hedging",
            body_pt=(
                "Dizer 'You are wrong' soa agressivo em debates em inglês. Reconheça "
                "parte da ideia ('I see your point', 'Fair enough'), introduza o contraste "
                "com 'however' ou 'not necessarily', e suavize pedidos ou críticas com "
                "'tend to', 'to some extent' e 'Would you mind + -ing?'."
            ),
            body_en=(
                "Saying 'You are wrong' sounds confrontational in English debates. "
                "Acknowledge part of the point ('I see your point', 'Fair enough'), "
                "pivot with 'however' or 'not necessarily', and soften requests or claims "
                "with 'tend to', 'to some extent', and 'Would you mind + -ing?'."
            ),
        ),
    ],
    key_phrases=[
        phrase(
            target="As far as I'm concerned, remote work boosts focus.",
            phonetic="/æz fɑːr æz aɪm kənˈsɜːrnd rɪˈmoʊt wɜːrk buːsts ˈfoʊkəs/",
            translation_pt="No que me diz respeito, o trabalho remoto aumenta o foco.",
            translation_en="As far as I'm concerned, remote work boosts focus.",
        ),
        phrase(
            target="On the one hand, it saves time; on the other hand, it feels isolating.",
            phonetic="/ɑːn ðə wʌn hænd ɪt seɪvz taɪm ɑːn ði ˈʌðər hænd ɪt fiːlz ˈaɪsəleɪtɪŋ/",
            translation_pt="Por um lado, economiza tempo; por outro, parece isolante.",
            translation_en="On the one hand, it saves time; on the other hand, it feels isolating.",
        ),
        phrase(
            target="I see your point; however, the data tells a different story.",
            phonetic="/aɪ siː jʊr pɔɪnt haʊˈevər ðə ˈdeɪtə telz ə ˈdɪfrənt ˈstɔːri/",
            translation_pt="Entendo o seu ponto; no entanto, os dados contam outra história.",
            translation_en="I see your point; however, the data tells a different story.",
        ),
        phrase(
            target="Despite the tight deadline, the team delivered solid results.",
            phonetic="/dɪˈspaɪt ðə taɪt ˈdedlaɪn ðə tiːm dɪˈlɪvərd ˈsɑːlɪd rɪˈzʌlts/",
            translation_pt="Apesar do prazo apertado, a equipe entregou resultados sólidos.",
            translation_en="Despite the tight deadline, the team delivered solid results.",
        ),
        phrase(
            target="We won't reach a consensus unless everyone compromises.",
            phonetic="/wiː woʊnt riːtʃ ə kənˈsensəs ənˈles ˈevriwʌn ˈkɑːmprəmaɪzɪz/",
            translation_pt="Não chegaremos a um consenso a menos que todos cedam um pouco.",
            translation_en="We won't reach a consensus unless everyone compromises.",
        ),
        phrase(
            target="Would you mind clarifying what you meant by that?",
            phonetic="/wʊd juː maɪnd ˈklærəfaɪɪŋ wʌt juː ment baɪ ðæt/",
            translation_pt="Você se importaria de esclarecer o que quis dizer com isso?",
            translation_en="Would you mind clarifying what you meant by that?",
        ),
    ],
)

_u10_l1 = lesson(
    lid="en_u10_l1",
    title_pt="Expressando Nuance",
    title_en="Expressing Nuance",
    icon="chat",
    xp_reward=45,
    kind="skill",
    vocab_items=[
        vocab(
            word="As far as I'm concerned",
            translation="No que me diz respeito / Na minha opinião",
            phonetic="/æz fɑːr æz aɪm kənˈsɜːrnd/",
            example_sentence="As far as I'm concerned, quality always beats speed.",
            example_translation="No que me diz respeito, qualidade sempre supera velocidade.",
        ),
        vocab(
            word="On the one hand",
            translation="Por um lado",
            phonetic="/ɑːn ðə wʌn hænd/",
            example_sentence="On the one hand, living downtown is convenient.",
            example_translation="Por um lado, morar no centro é conveniente.",
        ),
        vocab(
            word="On the other hand",
            translation="Por outro lado",
            phonetic="/ɑːn ði ˈʌðər hænd/",
            example_sentence="On the other hand, rent there is quite steep.",
            example_translation="Por outro lado, o aluguel lá é bem salgado.",
        ),
        vocab(
            word="From my perspective",
            translation="Da minha perspectiva",
            phonetic="/frʌm maɪ pərˈspektɪv/",
            example_sentence="From my perspective, hybrid schedules work best.",
            example_translation="Da minha perspectiva, horários híbridos funcionam melhor.",
        ),
        vocab(
            word="To be fair",
            translation="Para ser justo(a)",
            phonetic="/tuː biː fer/",
            example_sentence="To be fair, the committee had very little notice.",
            example_translation="Para ser justo, o comitê teve pouquíssimo aviso prévio.",
        ),
        vocab(
            word="Nuance",
            translation="Nuance / Sutileza",
            phonetic="/ˈnuːɑːns/",
            example_sentence="Complex policies require nuance rather than slogans.",
            example_translation="Políticas complexas exigem nuance em vez de slogans.",
        ),
    ],
    exercises=[
        ex_mc(
            eid="en10_1_1",
            prompt_pt="Qual expressão introduz sua opinião pessoal com naturalidade em um debate?",
            prompt_en="Which expression naturally introduces your personal stance in a debate?",
            source_text="___, investing in public libraries pays off for decades.",
            options=[
                "As far as I'm concerned",
                "On the another hand",
                "To be fairly",
                "From my looking",
            ],
            correct_answer="As far as I'm concerned",
            audio_text="As far as I'm concerned, investing in public libraries pays off for decades.",
            explanation_pt="'As far as I'm concerned' equivale a 'no que me diz respeito' em nível B2.",
            explanation_en="'As far as I'm concerned' smoothly frames a personal viewpoint.",
        ),
        ex_wb(
            eid="en10_1_2",
            prompt_pt="Monte em inglês: \"Por um lado, o plano é ousado.\"",
            prompt_en="Build in English: \"On the one hand, the plan is bold.\"",
            source_text="Por um lado, o plano é ousado.",
            word_bank=["hand", "bold", "one", "the", "On", "is", "plan", "the", "other", "seems"],
            accepted_answers=[
                "On the one hand the plan is bold",
                "On the one hand, the plan is bold.",
            ],
            audio_text="On the one hand, the plan is bold.",
            explanation_pt="Use sempre o artigo 'the' em 'On the one hand'.",
            explanation_en="Always keep 'the' in the fixed frame 'On the one hand'.",
        ),
        ex_fb(
            eid="en10_1_3",
            prompt_pt="Complete a frase para apresentar seu ponto de vista:",
            prompt_en="Complete the sentence to frame your viewpoint:",
            source_text="___ my perspective, urban parks deserve higher funding.",
            options=["From", "At", "With", "Onto"],
            correct_answer="From",
            audio_text="From my perspective, urban parks deserve higher funding.",
            explanation_pt="A preposição fixa é 'From': 'From my perspective' ou 'From my point of view'.",
            explanation_en="The fixed collocation is 'From my perspective'.",
        ),
        ex_ls(
            eid="en10_1_4",
            prompt_pt="Ouça o comentário e escolha a interpretação correta:",
            prompt_en="Listen to the comment and choose the accurate meaning:",
            audio_text="To be fair, both proposals address real problems.",
            options=[
                "Reconhece com justiça que ambas as propostas têm mérito",
                "Afirma que nenhuma das propostas faz sentido",
                "Recusa-se a ouvir o outro lado do debate",
            ],
            correct_answer="Reconhece com justiça que ambas as propostas têm mérito",
            explanation_pt="'To be fair' reconhece um ponto positivo ou atenuante com imparcialidade.",
            explanation_en="'To be fair' concedes a valid point impartially.",
        ),
        ex_sp(
            eid="en10_1_5",
            prompt_pt="Fale esta frase ponderada em voz alta:",
            prompt_en="Speak this balanced statement aloud:",
            source_text="On the other hand, flexibility keeps morale high.",
            audio_text="On the other hand, flexibility keeps morale high.",
            phonetic="/ɑːn ði ˈʌðər hænd ˌfleksəˈbɪləti kiːps məˈræl haɪ/",
            accepted_answers=[
                "on the other hand flexibility keeps morale high",
                "On the other hand, flexibility keeps morale high.",
            ],
        ),
        ex_mp(
            eid="en10_1_6",
            prompt_pt="Associe cada expressão ao seu significado em português:",
            prompt_en="Match each expression with its Portuguese meaning:",
            pairs=[
                ("As far as I'm concerned", "No que me diz respeito"),
                ("On the one hand", "Por um lado"),
                ("On the other hand", "Por outro lado"),
                ("To be fair", "Para ser justo"),
                ("Nuance", "Sutileza de sentido"),
            ],
        ),
    ],
)

_u10_l2 = lesson(
    lid="en_u10_l2",
    title_pt="Discordando com Educação",
    title_en="Politely Disagreeing",
    icon="hand_raise",
    xp_reward=45,
    kind="skill",
    vocab_items=[
        vocab(
            word="I see your point",
            translation="Entendo o seu ponto de vista",
            phonetic="/aɪ siː jʊr pɔɪnt/",
            example_sentence="I see your point, though we need stronger evidence.",
            example_translation="Entendo o seu ponto, embora precisemos de evidências mais fortes.",
        ),
        vocab(
            word="However",
            translation="No entanto / Contudo",
            phonetic="/haʊˈevər/",
            example_sentence="The idea is creative; however, the budget is frozen.",
            example_translation="A ideia é criativa; no entanto, o orçamento está congelado.",
        ),
        vocab(
            word="Fair enough",
            translation="Faz sentido / Justo",
            phonetic="/fer ɪˈnʌf/",
            example_sentence="Fair enough, let's test your approach first.",
            example_translation="Faz sentido, vamos testar a sua abordagem primeiro.",
        ),
        vocab(
            word="Not necessarily",
            translation="Não necessariamente",
            phonetic="/nɑːt ˌnesəˈserəli/",
            example_sentence="More hours do not necessarily produce better work.",
            example_translation="Mais horas não produzem necessariamente um trabalho melhor.",
        ),
        vocab(
            word="Beg to differ",
            translation="Discordar respeitosamente",
            phonetic="/beɡ tuː ˈdɪfər/",
            example_sentence="With respect, I beg to differ on that conclusion.",
            example_translation="Com respeito, discordo dessa conclusão.",
        ),
        vocab(
            word="Counterargument",
            translation="Contra-argumento",
            phonetic="/ˈkaʊntərˌɑːrɡjumənt/",
            example_sentence="Always anticipate the strongest counterargument.",
            example_translation="Sempre antecipe o contra-argumento mais forte.",
        ),
    ],
    exercises=[
        ex_dl(
            eid="en10_2_1",
            prompt_pt="Como discordar com elegância da opinião do Leo?",
            prompt_en="How can you politely disagree with Leo's claim?",
            speaker_name="Leo",
            speaker_voice_id=5,
            source_text="Cutting the training budget is the fastest way to boost profits.",
            audio_text="Cutting the training budget is the fastest way to boost profits.",
            reply_prefix="You:",
            options=[
                "I see your point; however, skipping training can hurt quality later.",
                "You are completely wrong and know nothing about budgets.",
                "Yes, profits are always blue in the morning.",
            ],
            correct_answer="I see your point; however, skipping training can hurt quality later.",
            explanation_pt="Reconhecer o raciocínio do outro antes de usar 'however' mantém o debate construtivo.",
            explanation_en="Validating first and pivoting with 'however' keeps debates constructive.",
        ),
        ex_fb(
            eid="en10_2_2",
            prompt_pt="Escolha o conectivo de contraste adequado após ponto e vírgula:",
            prompt_en="Choose the right contrast linker after the semicolon:",
            source_text="That software looks affordable; ___, hidden fees add up fast.",
            options=["however", "despite", "unless", "therefore"],
            correct_answer="however",
            audio_text="That software looks affordable; however, hidden fees add up fast.",
            explanation_pt="'However' liga orações contrastantes e costuma vir entre ponto e vírgula e vírgula.",
            explanation_en="'However' links contrasting clauses and often sits between a semicolon and a comma.",
        ),
        ex_wb(
            eid="en10_2_3",
            prompt_pt="Traduza para o inglês: \"Entendo seu ponto, mas não concordo necessariamente.\"",
            prompt_en="Translate into English: \"I see your point, but I don't necessarily agree.\"",
            source_text="Entendo seu ponto, mas não concordo necessariamente.",
            word_bank=[
                "agree",
                "see",
                "necessarily",
                "your",
                "don't",
                "I",
                "point",
                "but",
                "I",
                "fair",
                "however",
            ],
            accepted_answers=[
                "I see your point but I don't necessarily agree",
                "I see your point, but I don't necessarily agree.",
            ],
            audio_text="I see your point, but I don't necessarily agree.",
            explanation_pt="'Not necessarily' suaviza a discordância ao mostrar que há exceções.",
            explanation_en="'Not necessarily' softens disagreement by leaving room for nuance.",
        ),
        ex_lt(
            eid="en10_2_4",
            prompt_pt="Ouça e digite exatamente a frase em inglês:",
            prompt_en="Listen and type the exact English sentence:",
            audio_text="Fair enough, let's consider the counterargument.",
            accepted_answers=[
                "Fair enough, let's consider the counterargument.",
                "Fair enough, let's consider the counterargument",
                "Fair enough let's consider the counterargument",
                "Fair enough, let us consider the counterargument.",
                "Fair enough let us consider the counterargument",
            ],
            hint_pt="Comece com 'Fair enough'...",
            hint_en="Start with 'Fair enough'...",
        ),
        ex_sp(
            eid="en10_2_5",
            prompt_pt="Pratique esta discordância educada e formal:",
            prompt_en="Practice this polite formal disagreement:",
            source_text="With respect, I beg to differ on that issue.",
            audio_text="With respect, I beg to differ on that issue.",
            phonetic="/wɪð rɪˈspekt aɪ beɡ tuː ˈdɪfər ɑːn ðæt ˈɪʃuː/",
            accepted_answers=[
                "with respect i beg to differ on that issue",
                "With respect, I beg to differ on that issue.",
            ],
        ),
        ex_tt(
            eid="en10_2_6",
            prompt_pt="Escreva em inglês: \"Não necessariamente.\"",
            prompt_en="Write in English: \"Not necessarily.\"",
            source_text="Não necessariamente.",
            accepted_answers=["Not necessarily", "Not necessarily."],
            hint_pt="Comece com 'Not'...",
            hint_en="Start with 'Not'...",
        ),
    ],
)

_u10_l3 = lesson(
    lid="en_u10_l3",
    title_pt="Causa, Contraste & Concessão",
    title_en="Cause, Contrast & Concession",
    icon="compass",
    xp_reward=45,
    kind="skill",
    vocab_items=[
        vocab(
            word="Although",
            translation="Embora / Ainda que",
            phonetic="/ɔːlˈðoʊ/",
            example_sentence="Although the schedule was packed, we finished on time.",
            example_translation="Embora a agenda estivesse lotada, terminamos no prazo.",
        ),
        vocab(
            word="Despite",
            translation="Apesar de",
            phonetic="/dɪˈspaɪt/",
            example_sentence="Despite the rain, the outdoor debate drew a crowd.",
            example_translation="Apesar da chuva, o debate ao ar livre atraiu público.",
        ),
        vocab(
            word="Unless",
            translation="A menos que / Salvo se",
            phonetic="/ənˈles/",
            example_sentence="Nothing will change unless we rethink the process.",
            example_translation="Nada mudará a menos que repensemos o processo.",
        ),
        vocab(
            word="Whereas",
            translation="Ao passo que / Enquanto",
            phonetic="/werˈæz/",
            example_sentence="Print sales declined, whereas digital subscriptions grew.",
            example_translation="Vendas impressas caíram, ao passo que assinaturas digitais cresceram.",
        ),
        vocab(
            word="Therefore",
            translation="Portanto / Por isso",
            phonetic="/ˈðerfɔːr/",
            example_sentence="The evidence is clear; therefore, we support the reform.",
            example_translation="A evidência é clara; portanto, apoiamos a reforma.",
        ),
        vocab(
            word="Nevertheless",
            translation="Ainda assim / Não obstante",
            phonetic="/ˌnevərðəˈles/",
            example_sentence="The risks are real; nevertheless, the opportunity is worth taking.",
            example_translation="Os riscos são reais; ainda assim, vale aproveitar a oportunidade.",
        ),
    ],
    exercises=[
        ex_mc(
            eid="en10_3_1",
            prompt_pt="Qual frase usa 'Despite' corretamente segundo a gramática inglesa?",
            prompt_en="Which sentence uses 'Despite' grammatically correctly?",
            source_text="Escolha a opção sem erros de estrutura:",
            options=[
                "Despite the heavy traffic, we arrived before the panel began.",
                "Despite of the heavy traffic, we arrived before the panel began.",
                "Despite it was raining heavily, we arrived on time.",
                "Despite she felt exhausted, she presented her argument.",
            ],
            correct_answer="Despite the heavy traffic, we arrived before the panel began.",
            audio_text="Despite the heavy traffic, we arrived before the panel began.",
            explanation_pt="'Despite' nunca usa 'of' e pede substantivo ou gerúndio, nunca oração direta com sujeito + verbo.",
            explanation_en="'Despite' never takes 'of' and precedes a noun phrase or gerund, not a finite clause.",
        ),
        ex_fb(
            eid="en10_3_2",
            prompt_pt="Complete com a conjunção condicional negativa correta:",
            prompt_en="Fill in the correct negative conditional conjunction:",
            source_text="We will miss the funding deadline ___ we finalize the budget tonight.",
            options=["unless", "despite", "whereas", "therefore"],
            correct_answer="unless",
            audio_text="We will miss the funding deadline unless we finalize the budget tonight.",
            explanation_pt="'Unless' significa 'if... not' (a menos que), seguido de verbo no afirmativo.",
            explanation_en="'Unless' means 'if not' and is followed by an affirmative verb.",
        ),
        ex_wb(
            eid="en10_3_3",
            prompt_pt="Monte em inglês: \"Embora fosse tarde, continuamos debatendo.\"",
            prompt_en="Build in English: \"Although it was late, we kept debating.\"",
            source_text="Embora fosse tarde, continuamos debatendo.",
            word_bank=["kept", "Although", "late", "debating", "was", "we", "it", "despite", "unless"],
            accepted_answers=[
                "Although it was late we kept debating",
                "Although it was late, we kept debating.",
            ],
            audio_text="Although it was late, we kept debating.",
        ),
        ex_ls(
            eid="en10_3_4",
            prompt_pt="Ouça a comparação e marque o resumo fiel:",
            prompt_en="Listen to the comparison and select the accurate summary:",
            audio_text="Morning sessions attract commuters, whereas evening workshops draw students.",
            options=[
                "Sessões matinais atraem trabalhadores, ao passo que oficinas noturnas atraem estudantes.",
                "Estudantes preferem manhãs porque trabalhadores não gostam de oficinas.",
                "Ninguém comparece às sessões da manhã nem às da noite.",
            ],
            correct_answer="Sessões matinais atraem trabalhadores, ao passo que oficinas noturnas atraem estudantes.",
            explanation_pt="'Whereas' contrasta dois fatos equilibrados na mesma frase.",
            explanation_en="'Whereas' contrasts two balanced facts in a single sentence.",
        ),
        ex_tt(
            eid="en10_3_5",
            prompt_pt="Traduza para o inglês: \"Apesar do risco, eles seguiram em frente.\"",
            prompt_en="Translate into English: \"Despite the risk, they moved forward.\"",
            source_text="Apesar do risco, eles seguiram em frente.",
            accepted_answers=[
                "Despite the risk, they moved forward",
                "Despite the risk, they moved forward.",
                "Despite the risk they moved forward",
                "In spite of the risk, they moved forward",
                "In spite of the risk, they moved forward.",
                "Despite the risk, they went ahead",
                "Despite the risk, they went ahead.",
            ],
            hint_pt="Use 'Despite the risk...'",
            hint_en="Use 'Despite the risk...'",
        ),
        ex_mp(
            eid="en10_3_6",
            prompt_pt="Conecte cada conjunção ou advérbio à sua função lógica:",
            prompt_en="Match each linker to its logical role in Portuguese:",
            pairs=[
                ("Although", "Embora (oração completa)"),
                ("Despite", "Apesar de (substantivo / -ing)"),
                ("Unless", "A menos que"),
                ("Whereas", "Ao passo que"),
                ("Therefore", "Portanto"),
            ],
        ),
        ex_sp(
            eid="en10_3_7",
            prompt_pt="Pronuncie com clareza esta frase com 'nevertheless':",
            prompt_en="Speak this sentence with 'nevertheless' clearly:",
            source_text="The plan is ambitious; nevertheless, it is achievable.",
            audio_text="The plan is ambitious; nevertheless, it is achievable.",
            phonetic="/ðə plæn ɪz æmˈbɪʃəs ˌnevərðəˈles ɪt ɪz əˈtʃiːvəbəl/",
            accepted_answers=[
                "the plan is ambitious nevertheless it is achievable",
                "The plan is ambitious; nevertheless, it is achievable.",
            ],
        ),
    ],
)

_u10_l4 = lesson(
    lid="en_u10_l4",
    title_pt="Atenuação & Pedidos Suaves",
    title_en="Hedging & Softening Requests",
    icon="spark",
    xp_reward=45,
    kind="skill",
    vocab_items=[
        vocab(
            word="I was wondering if",
            translation="Eu estava pensando se / Gostaria de saber se",
            phonetic="/aɪ wəz ˈwʌndərɪŋ ɪf/",
            example_sentence="I was wondering if you could share your notes.",
            example_translation="Eu estava pensando se você poderia compartilhar suas anotações.",
        ),
        vocab(
            word="Would you mind",
            translation="Você se importaria de",
            phonetic="/wʊd juː maɪnd/",
            example_sentence="Would you mind speaking a bit more slowly?",
            example_translation="Você se importaria de falar um pouco mais devagar?",
        ),
        vocab(
            word="Tend to",
            translation="Costumar / Tender a",
            phonetic="/tend tuː/",
            example_sentence="Audiences tend to remember stories better than raw stats.",
            example_translation="Plateias costumam lembrar histórias melhor do que números puros.",
        ),
        vocab(
            word="To some extent",
            translation="Até certo ponto",
            phonetic="/tuː sʌm ɪkˈstent/",
            example_sentence="I agree with your critique to some extent.",
            example_translation="Concordo com a sua crítica até certo ponto.",
        ),
        vocab(
            word="Arguably",
            translation="Possivelmente / Sem dúvida defensável",
            phonetic="/ˈɑːrɡjuəbli/",
            example_sentence="That was arguably the strongest point of the night.",
            example_translation="Esse foi, sem dúvida defensável, o ponto mais forte da noite.",
        ),
    ],
    exercises=[
        ex_dl(
            eid="en10_4_1",
            prompt_pt="Escolha o pedido mais gentil e natural em ambiente profissional:",
            prompt_en="Pick the most polite, natural request in a professional setting:",
            speaker_name="Maya",
            speaker_voice_id=1,
            source_text="I'm pretty swamped before lunch, but what do you need?",
            audio_text="I'm pretty swamped before lunch, but what do you need?",
            reply_prefix="You:",
            options=[
                "I was wondering if you could skim my draft sometime this afternoon.",
                "Read my draft right now because I said so.",
                "I wondering if you reading my slides yesterday.",
            ],
            correct_answer="I was wondering if you could skim my draft sometime this afternoon.",
            explanation_pt="'I was wondering if you could...' usa o passado contínuo para suavizar pedidos.",
            explanation_en="'I was wondering if you could...' uses past continuous framing to soften a request.",
        ),
        ex_fb(
            eid="en10_4_2",
            prompt_pt="Qual forma verbal segue 'Would you mind'?",
            prompt_en="Which verb form follows 'Would you mind'?",
            source_text="Would you mind ___ the summary before the panel starts?",
            options=["reviewing", "to review", "review", "reviewed"],
            correct_answer="reviewing",
            audio_text="Would you mind reviewing the summary before the panel starts?",
            explanation_pt="Após 'Would you mind', o verbo sempre vem no gerúndio (-ing).",
            explanation_en="After 'Would you mind', always use the -ing gerund form.",
        ),
        ex_wb(
            eid="en10_4_3",
            prompt_pt="Monte em inglês: \"Até certo ponto, concordo com essa proposta.\"",
            prompt_en="Build in English: \"To some extent, I agree with that proposal.\"",
            source_text="Até certo ponto, concordo com essa proposta.",
            word_bank=[
                "proposal",
                "some",
                "with",
                "To",
                "agree",
                "extent",
                "that",
                "I",
                "every",
                "despite",
            ],
            accepted_answers=[
                "To some extent I agree with that proposal",
                "To some extent, I agree with that proposal.",
            ],
            audio_text="To some extent, I agree with that proposal.",
        ),
        ex_lt(
            eid="en10_4_4",
            prompt_pt="Ouça e escreva a frase com atenuação:",
            prompt_en="Listen and type the hedged statement:",
            audio_text="People tend to listen more when the tone stays calm.",
            accepted_answers=[
                "People tend to listen more when the tone stays calm.",
                "People tend to listen more when the tone stays calm",
            ],
            hint_pt="Use 'tend to' após 'People'.",
            hint_en="Use 'tend to' after 'People'.",
        ),
        ex_sp(
            eid="en10_4_5",
            prompt_pt="Peça uma opinião com cortesia em voz alta:",
            prompt_en="Make this polite request aloud:",
            source_text="Would you mind clarifying your main concern?",
            audio_text="Would you mind clarifying your main concern?",
            phonetic="/wʊd juː maɪnd ˈklærəfaɪɪŋ jʊr meɪn kənˈsɜːrn/",
            accepted_answers=[
                "would you mind clarifying your main concern",
                "Would you mind clarifying your main concern?",
            ],
        ),
        ex_mc(
            eid="en10_4_6",
            prompt_pt="Por que falantes B2/C1 usam 'hedging' como 'arguably' ou 'tend to' em ensaios e debates?",
            prompt_en="Why do B2/C1 speakers use hedges like 'arguably' or 'tend to' in debates?",
            source_text="Compare: 'That policy always fails.' vs. 'That policy tends to underperform.'",
            options=[
                "Evita generalizações absolutas e torna o argumento mais crível e defensável",
                "Mostra que o falante não tem opinião nenhuma sobre o assunto",
                "Substitui completamente a necessidade de exemplos reais",
            ],
            correct_answer="Evita generalizações absolutas e torna o argumento mais crível e defensável",
            explanation_pt="Generalizações como 'always' são fáceis de refutar; atenuadores protegem seu argumento.",
            explanation_en="Absolute claims like 'always' are easy to refute; hedges make arguments more defensible.",
        ),
    ],
)

_u10_l5 = lesson(
    lid="en_u10_l5",
    title_pt="Revisão de Argumentação",
    title_en="Argumentation Review",
    icon="trophy",
    xp_reward=60,
    kind="review",
    vocab_items=[
        vocab(
            word="Compromise",
            translation="Acordo / Concessão mútua",
            phonetic="/ˈkɑːmprəmaɪz/",
            example_sentence="Both teams reached a practical compromise.",
            example_translation="Ambas as equipes chegaram a um acordo prático.",
        ),
        vocab(
            word="Consensus",
            translation="Consenso",
            phonetic="/kənˈsensəs/",
            example_sentence="It took an hour to build consensus around the plan.",
            example_translation="Levou uma hora para construir consenso em torno do plano.",
        ),
        vocab(
            word="Persuasive",
            translation="Persuasivo(a)",
            phonetic="/pərˈsweɪsɪv/",
            example_sentence="Her concrete examples made the pitch persuasive.",
            example_translation="Os exemplos concretos dela tornaram a apresentação persuasiva.",
        ),
        vocab(
            word="Valid point",
            translation="Ponto válido",
            phonetic="/ˈvælɪd pɔɪnt/",
            example_sentence="You raise a valid point about maintenance costs.",
            example_translation="Você levanta um ponto válido sobre custos de manutenção.",
        ),
        vocab(
            word="In the long run",
            translation="No longo prazo",
            phonetic="/ɪn ðə lɔːŋ rʌn/",
            example_sentence="Training pays off in the long run.",
            example_translation="Treinamento compensa no longo prazo.",
        ),
    ],
    exercises=[
        ex_wb(
            eid="en10_5_1",
            prompt_pt="Monte em inglês: \"Apesar dos custos iniciais, isso compensa no longo prazo.\"",
            prompt_en="Build in English: \"Despite initial costs, it pays off in the long run.\"",
            source_text="Apesar dos custos iniciais, isso compensa no longo prazo.",
            word_bank=[
                "run",
                "initial",
                "off",
                "Despite",
                "long",
                "it",
                "costs",
                "pays",
                "the",
                "in",
                "although",
                "of",
            ],
            accepted_answers=[
                "Despite initial costs it pays off in the long run",
                "Despite initial costs, it pays off in the long run.",
            ],
            audio_text="Despite initial costs, it pays off in the long run.",
        ),
        ex_fb(
            eid="en10_5_2",
            prompt_pt="Escolha a estrutura correta para manter o debate aberto:",
            prompt_en="Pick the right structure to keep the debate productive:",
            source_text="We will not reach a consensus ___ everyone makes a compromise.",
            options=["unless", "despite", "however", "whereas"],
            correct_answer="unless",
            audio_text="We will not reach a consensus unless everyone makes a compromise.",
        ),
        ex_dl(
            eid="en10_5_3",
            prompt_pt="Responda ao colega reconhecendo o mérito e propondo um meio-termo:",
            prompt_en="Reply acknowledging merit and proposing a middle ground:",
            speaker_name="Claire",
            speaker_voice_id=2,
            source_text="If we rush this launch, customer support might get overwhelmed.",
            audio_text="If we rush this launch, customer support might get overwhelmed.",
            reply_prefix="You:",
            options=[
                "You raise a valid point; to be fair, a phased rollout could be a good compromise.",
                "Although despite your point, we never talk to customers.",
                "Would you mind to rush everything today?",
            ],
            correct_answer="You raise a valid point; to be fair, a phased rollout could be a good compromise.",
        ),
        ex_ls(
            eid="en10_5_4",
            prompt_pt="Ouça a conclusão do painel e identifique o argumento central:",
            prompt_en="Listen to the panel wrap-up and identify the core point:",
            audio_text="Although the survey results are mixed, what makes her case persuasive is the long-term data.",
            options=[
                "Os dados de longo prazo tornam o argumento dela convincente, apesar da pesquisa mista.",
                "A pesquisa foi unânime contra o argumento dela.",
                "Ela não apresentou nenhum dado de longo prazo.",
            ],
            correct_answer="Os dados de longo prazo tornam o argumento dela convincente, apesar da pesquisa mista.",
        ),
        ex_tt(
            eid="en10_5_5",
            prompt_pt="Traduza para o inglês: \"No que me diz respeito, você levantou um ponto válido.\"",
            prompt_en="Translate into English: \"As far as I'm concerned, you raised a valid point.\"",
            source_text="No que me diz respeito, você levantou um ponto válido.",
            accepted_answers=[
                "As far as I'm concerned, you raised a valid point.",
                "As far as I'm concerned, you raised a valid point",
                "As far as I am concerned, you raised a valid point.",
                "As far as I'm concerned, you raise a valid point.",
                "As far as I'm concerned, you made a valid point.",
            ],
            hint_pt="Comece com 'As far as I'm concerned...'",
            hint_en="Start with 'As far as I'm concerned...'",
        ),
        ex_mp(
            eid="en10_5_6",
            prompt_pt="Revise o vocabulário essencial de debates:",
            prompt_en="Review key debate vocabulary:",
            pairs=[
                ("Compromise", "Concessão mútua"),
                ("Consensus", "Consenso"),
                ("Persuasive", "Persuasivo"),
                ("Valid point", "Ponto válido"),
                ("In the long run", "No longo prazo"),
            ],
        ),
        ex_sp(
            eid="en10_5_7",
            prompt_pt="Fale a frase de fechamento com fluência:",
            prompt_en="Speak this closing statement fluently:",
            source_text="From my perspective, a clear compromise helps everyone in the long run.",
            audio_text="From my perspective, a clear compromise helps everyone in the long run.",
            phonetic="/frʌm maɪ pərˈspektɪv ə klɪr ˈkɑːmprəmaɪz helps ˈevriwʌn ɪn ðə lɔːŋ rʌn/",
            accepted_answers=[
                "from my perspective a clear compromise helps everyone in the long run",
                "From my perspective, a clear compromise helps everyone in the long run.",
            ],
        ),
    ],
)

_u10_story = story(
    sid="en_story_10",
    title_pt="O Debate do Café",
    title_en="The Coffee Shop Debate",
    subtitle_pt="Leo e Maya trocam argumentos sobre trabalho remoto enquanto tomam um café.",
    subtitle_en="Leo and Maya debate remote work versus the office over coffee.",
    icon="coffee",
    duration_min=4,
    xp_reward=50,
    lines=[
        story_nar(
            sid="ens10_1",
            text="On a rainy Friday afternoon, Leo and Maya meet at their neighborhood café to compare notes on their companies' new office policies.",
            translation_pt="Em uma tarde chuvosa de sexta-feira, Leo e Maya se encontram no café do bairro para comparar as novas políticas de escritório de suas empresas.",
            translation_en="On a rainy Friday afternoon, Leo and Maya meet at their neighborhood café to compare notes on their companies' new office policies.",
        ),
        story_dlg(
            sid="ens10_2",
            speaker="Leo",
            avatar="avatar_leo",
            text="As far as I'm concerned, being back in the office full-time sparks spontaneous ideas that video calls just cannot match.",
            translation_pt="No que me diz respeito, voltar ao escritório em tempo integral gera ideias espontâneas que chamadas de vídeo simplesmente não alcançam.",
            translation_en="As far as I'm concerned, being back in the office full-time sparks spontaneous ideas that video calls just cannot match.",
        ),
        story_dlg(
            sid="ens10_3",
            speaker="Maya",
            avatar="avatar_maya",
            text="I see your point; however, on the one hand you get hallway chats, and on the other hand people lose two hours commuting every day.",
            translation_pt="Entendo o seu ponto; no entanto, por um lado você ganha conversas de corredor e, por outro, as pessoas perdem duas horas no trânsito todos os dias.",
            translation_en="I see your point; however, on the one hand you get hallway chats, and on the other hand people lose two hours commuting every day.",
        ),
        story_q(
            sid="ens10_q1",
            question_pt="Qual desvantagem do retorno presencial Maya destaca?",
            question_en="What drawback of returning to the office full-time does Maya highlight?",
            options=[
                "A falta de café gratuito no prédio",
                "As duas horas diárias perdidas no deslocamento",
                "O excesso de chamadas de vídeo em casa",
            ],
            correct_index=1,
        ),
        story_dlg(
            sid="ens10_4",
            speaker="Leo",
            avatar="avatar_leo",
            text="Fair enough—commuting is draining. Yet despite our quieter workspace at home, junior teammates often tend to feel stuck without quick mentorship.",
            translation_pt="Faz sentido — o deslocamento é exaustivo. Ainda assim, apesar do ambiente mais silencioso em casa, colegas juniores costumam se sentir travados sem mentoria rápida.",
            translation_en="Fair enough—commuting is draining. Yet despite our quieter workspace at home, junior teammates often tend to feel stuck without quick mentorship.",
        ),
        story_dlg(
            sid="ens10_5",
            speaker="Maya",
            avatar="avatar_maya",
            text="That is a valid point. Although remote days boost deep focus, mentoring clearly matters. Unless teams schedule deliberate office days, newcomers miss out.",
            translation_pt="Esse é um ponto válido. Embora dias remotos impulsionem o foco profundo, a mentoria claramente importa. A menos que as equipes agendem dias presenciais intencionais, novatos saem perdendo.",
            translation_en="That is a valid point. Although remote days boost deep focus, mentoring clearly matters. Unless teams schedule deliberate office days, newcomers miss out.",
        ),
        story_dlg(
            sid="ens10_6",
            speaker="Leo",
            avatar="avatar_leo",
            text="Would you mind testing a two-day hybrid rhythm next quarter? In the long run, that compromise might give us the best of both worlds.",
            translation_pt="Você se importaria de testar um ritmo híbrido de dois dias no próximo trimestre? No longo prazo, esse acordo pode nos dar o melhor dos dois mundos.",
            translation_en="Would you mind testing a two-day hybrid rhythm next quarter? In the long run, that compromise might give us the best of both worlds.",
        ),
        story_q(
            sid="ens10_q2",
            question_pt="A qual consenso Leo e Maya chegam no final da conversa?",
            question_en="What compromise do Leo and Maya reach by the end of the conversation?",
            options=[
                "Proibir trabalho remoto para todos os cargos",
                "Testar um modelo híbrido de dois dias presenciais no próximo trimestre",
                "Mudar o escritório inteiro para dentro do café",
            ],
            correct_index=1,
        ),
        story_dlg(
            sid="ens10_7",
            speaker="Maya",
            avatar="avatar_maya",
            text="Count me in! Funny how a polite debate over espresso builds consensus faster than ten endless emails.",
            translation_pt="Tô dentro! Engraçado como um debate educado tomando um expresso constrói consenso mais rápido do que dez e-mails intermináveis.",
            translation_en="Count me in! Funny how a polite debate over espresso builds consensus faster than ten endless emails.",
        ),
        story_match(
            sid="ens10_match",
            pairs=[
                ("As far as I'm concerned", "No que me diz respeito"),
                ("I see your point", "Entendo o seu ponto"),
                ("Fair enough", "Faz sentido"),
                ("Compromise", "Acordo / Meio-termo"),
                ("In the long run", "No longo prazo"),
            ],
        ),
    ],
)

u10 = unit(
    uid="en_u10",
    number=10,
    section=SECTION_NUM,
    section_title_pt=SECTION_TITLE_PT,
    section_title_en=SECTION_TITLE_EN,
    cefr=CEFR_LEVEL,
    title_pt="Opiniões, Debates & Persuasão",
    title_en="Opinions, Debates & Persuasion",
    subtitle_pt="Defenda pontos de vista com nuance, discorde com diplomacia e conecte argumentos complexos.",
    subtitle_en="Defend viewpoints with nuance, disagree diplomatically, and connect complex arguments.",
    theme_color="#9333EA",
    chest_id="en_u10_chest",
    guidebook=_u10_guidebook,
    story=_u10_story,
    lessons=[_u10_l1, _u10_l2, _u10_l3, _u10_l4, _u10_l5],
)

# ---------------------------------------------------------------------------
# Unit 11: Phrasal Verbs & Expressões Nativas
# ---------------------------------------------------------------------------

_u11_guidebook = guidebook(
    overview_pt=(
        "O inglês autêntico do dia a dia e do trabalho é movido por phrasal verbs "
        "('figure out', 'put off', 'wrap up'), expressões idiomáticas ('cut corners', "
        "'call it a day', 'on the same page') e colocações fixas ('make sense', "
        "'do a favor', 'heavy rain'). Dominar esses blocos evita traduções literais "
        "do português e deixa sua fala imediatamente mais natural."
    ),
    overview_en=(
        "Everyday and workplace English runs on phrasal verbs ('figure out', 'put off', "
        "'wrap up'), native idioms ('cut corners', 'call it a day', 'on the same page'), "
        "and fixed collocations ('make sense', 'do a favor', 'heavy rain'). Mastering these "
        "chunks prevents word-for-word translation and makes your speech immediately natural."
    ),
    tips=[
        tip(
            title_pt="Phrasal verbs separáveis vs. inseparáveis",
            title_en="Separable vs. inseparable phrasal verbs",
            body_pt=(
                "Em phrasal verbs separáveis como 'figure out' ou 'put off', um substantivo "
                "pode ir no meio ou no fim ('put off the call' / 'put the call off'), mas um "
                "pronome PRECISA ir no meio ('put it off', nunca 'put off it'). Já em "
                "inseparáveis como 'run into', o objeto vem sempre depois ('I ran into Maya')."
            ),
            body_en=(
                "With separable phrasal verbs like 'figure out' or 'put off', a noun object "
                "can sit in the middle or at the end ('put off the call' / 'put the call off'), "
                "but a pronoun MUST go in the middle ('put it off', never 'put off it'). With "
                "inseparable ones like 'run into', the object always stays after ('I ran into Maya')."
            ),
        ),
        tip(
            title_pt="Colocações: Make vs. Do e adjetivos fixos",
            title_en="Collocations: Make vs. Do and fixed pairings",
            body_pt=(
                "Em português usamos 'fazer' para quase tudo, mas o inglês divide: "
                "use 'make' para resultados lógicos, escolhas e criação ('make sense', "
                "'make progress', 'make up your mind') e 'do' para tarefas e favores "
                "('do a favor', 'do research'). Da mesma forma, chuva forte é 'heavy rain', "
                "não 'strong rain'."
            ),
            body_en=(
                "English splits actions that Portuguese groups under 'fazer': use 'make' "
                "for logical outcomes, choices, and creation ('make sense', 'make progress', "
                "'make up your mind'), and 'do' for tasks and favors ('do a favor', "
                "'do research'). Likewise, natural English pairs 'heavy' with 'rain', not 'strong'."
            ),
        ),
        tip(
            title_pt="Idiomas entendidos pelo contexto",
            title_en="Reading idioms in context, not word for word",
            body_pt=(
                "'Cut corners' não envolve tesouras: significa pular etapas para economizar "
                "tempo ou dinheiro, prejudicando a qualidade. 'Call it a day' significa "
                "encerrar o trabalho por hoje, e 'on the same page' quer dizer estar totalmente "
                "alinhado sobre um plano."
            ),
            body_en=(
                "'Cut corners' has nothing to do with scissors—it means skipping steps to save "
                "time or money at the expense of quality. 'Call it a day' means stopping work "
                "for the day, and 'on the same page' means sharing the exact same understanding."
            ),
        ),
    ],
    key_phrases=[
        phrase(
            target="Let's figure out the root cause before we act.",
            phonetic="/lets ˈfɪɡjər aʊt ðə ruːt kɔːz bɪˈfɔːr wiː ækt/",
            translation_pt="Vamos descobrir a causa raiz antes de agir.",
            translation_en="Let's figure out the root cause before we act.",
        ),
        phrase(
            target="Don't put off that conversation—it's better to address it now.",
            phonetic="/doʊnt pʊt ɔːf ðæt ˌkɑːnvərˈseɪʃən ɪts ˈbetər tuː əˈdres ɪt naʊ/",
            translation_pt="Não adie essa conversa — é melhor resolver isso agora.",
            translation_en="Don't put off that conversation—it's better to address it now.",
        ),
        phrase(
            target="I'll wrap up the summary and follow up with you tomorrow.",
            phonetic="/aɪl ræp ʌp ðə ˈsʌməri ænd ˈfɑːloʊ ʌp wɪð juː təˈmɑːroʊ/",
            translation_pt="Vou concluir o resumo e dar retorno a você amanhã.",
            translation_en="I'll wrap up the summary and follow up with you tomorrow.",
        ),
        phrase(
            target="If we cut corners now, we'll pay for it later.",
            phonetic="/ɪf wiː kʌt ˈkɔːrnərz naʊ wiːl peɪ fɔːr ɪt ˈleɪtər/",
            translation_pt="Se pegarmos atalhos agora, vamos pagar caro depois.",
            translation_en="If we cut corners now, we'll pay for it later.",
        ),
        phrase(
            target="Are we all on the same page before we call it a day?",
            phonetic="/ɑːr wiː ɔːl ɑːn ðə seɪm peɪdʒ bɪˈfɔːr wiː kɔːl ɪt ə deɪ/",
            translation_pt="Estamos todos alinhados antes de encerrar por hoje?",
            translation_en="Are we all on the same page before we call it a day?",
        ),
        phrase(
            target="Heavy rain delayed our flight, which honestly makes sense.",
            phonetic="/ˈhevi reɪn dɪˈleɪd ˈaʊər flaɪt wɪtʃ ˈɑːnəstli meɪks sens/",
            translation_pt="Chuva forte atrasou nosso voo, o que honestamente faz sentido.",
            translation_en="Heavy rain delayed our flight, which honestly makes sense.",
        ),
    ],
)

_u11_l1 = lesson(
    lid="en_u11_l1",
    title_pt="Phrasal Verbs do Cotidiano",
    title_en="Everyday Phrasal Verbs",
    icon="brain_fsrs",
    xp_reward=45,
    kind="skill",
    vocab_items=[
        vocab(
            word="Figure out",
            translation="Descobrir / Resolver / Entender",
            phonetic="/ˈfɪɡjər aʊt/",
            example_sentence="It took us an hour to figure out why the app crashed.",
            example_translation="Levamos uma hora para descobrir por que o app travou.",
        ),
        vocab(
            word="Put off",
            translation="Adiar / Deixar para depois",
            phonetic="/pʊt ɔːf/",
            example_sentence="Never put off important checkups until next year.",
            example_translation="Nunca adie exames importantes para o ano que vem.",
        ),
        vocab(
            word="Run into",
            translation="Encontrar por acaso / Deparar-se com",
            phonetic="/rʌn ˈɪntuː/",
            example_sentence="I ran into my former professor at the bookstore.",
            example_translation="Encontrei meu ex-professor por acaso na livraria.",
        ),
        vocab(
            word="Turn down",
            translation="Recusar (ou diminuir o volume)",
            phonetic="/tɜːrn daʊn/",
            example_sentence="She turned down the offer because the hours were rigid.",
            example_translation="Ela recusou a oferta porque os horários eram rígidos.",
        ),
        vocab(
            word="Come up with",
            translation="Bolar / Ter uma ideia / Propor",
            phonetic="/kʌm ʌp wɪð/",
            example_sentence="Who came up with such a clever workaround?",
            example_translation="Quem teve uma solução alternativa tão inteligente?",
        ),
        vocab(
            word="Get over",
            translation="Superar",
            phonetic="/ɡet ˈoʊvər/",
            example_sentence="It takes time to get over a tough setback.",
            example_translation="Leva tempo para superar um revés difícil.",
        ),
    ],
    exercises=[
        ex_mc(
            eid="en11_1_1",
            prompt_pt="Qual opção usa o pronome 'it' na posição correta com 'put off'?",
            prompt_en="Which option places the pronoun 'it' correctly with 'put off'?",
            source_text="The dentist appointment is tomorrow—please don't ___.",
            options=[
                "put it off",
                "put off it",
                "off put it",
                "putting off it",
            ],
            correct_answer="put it off",
            audio_text="The dentist appointment is tomorrow—please don't put it off.",
            explanation_pt="Com phrasal verbs separáveis, pronomes como 'it' ou 'them' ficam sempre no meio.",
            explanation_en="With separable phrasal verbs, pronouns like 'it' or 'them' must go in the middle.",
        ),
        ex_wb(
            eid="en11_1_2",
            prompt_pt="Monte em inglês: \"Precisamos descobrir o que aconteceu.\"",
            prompt_en="Build in English: \"We need to figure out what happened.\"",
            source_text="Precisamos descobrir o que aconteceu.",
            word_bank=["out", "happened", "We", "to", "what", "figure", "need", "off", "run"],
            accepted_answers=[
                "We need to figure out what happened",
                "We need to figure out what happened.",
            ],
            audio_text="We need to figure out what happened.",
        ),
        ex_fb(
            eid="en11_1_3",
            prompt_pt="Complete o relato de um encontro inesperado:",
            prompt_en="Complete the sentence about an unexpected meeting:",
            source_text="Guess who I ___ at the train station this morning—Maya!",
            options=["ran into", "put off", "turned down", "figured out"],
            correct_answer="ran into",
            audio_text="Guess who I ran into at the train station this morning—Maya!",
            explanation_pt="'Run into someone' significa encontrar alguém por acaso.",
            explanation_en="'Run into someone' means to meet someone unexpectedly.",
        ),
        ex_ls(
            eid="en11_1_4",
            prompt_pt="Ouça e identifique o que aconteceu na história:",
            prompt_en="Listen and identify what happened in the story:",
            audio_text="Tom came up with a smart backup plan after the client turned down the first pitch.",
            options=[
                "Tom criou um plano B inteligente depois que o cliente recusou a primeira proposta.",
                "O cliente aceitou a primeira proposta antes de Tom chegar.",
                "Tom recusou o plano B do cliente sem olhar.",
            ],
            correct_answer="Tom criou um plano B inteligente depois que o cliente recusou a primeira proposta.",
        ),
        ex_sp(
            eid="en11_1_5",
            prompt_pt="Pratique esta frase com 'figure out' e 'put off':",
            prompt_en="Speak this sentence with 'figure out' and 'put off':",
            source_text="Let's figure this out instead of putting it off.",
            audio_text="Let's figure this out instead of putting it off.",
            phonetic="/lets ˈfɪɡjər ðɪs aʊt ɪnˈsted ʌv ˈpʊtɪŋ ɪt ɔːf/",
            accepted_answers=[
                "let's figure this out instead of putting it off",
                "Let's figure this out instead of putting it off.",
            ],
        ),
        ex_mp(
            eid="en11_1_6",
            prompt_pt="Combine cada phrasal verb com seu equivalente em português:",
            prompt_en="Match each phrasal verb to its Portuguese meaning:",
            pairs=[
                ("Figure out", "Descobrir / Resolver"),
                ("Put off", "Adiar"),
                ("Run into", "Encontrar por acaso"),
                ("Turn down", "Recusar"),
                ("Come up with", "Ter uma ideia / Propor"),
            ],
        ),
    ],
)

_u11_l2 = lesson(
    lid="en_u11_l2",
    title_pt="Phrasal Verbs de Trabalho & Ritmo",
    title_en="Work & Momentum Phrasal Verbs",
    icon="clock",
    xp_reward=45,
    kind="skill",
    vocab_items=[
        vocab(
            word="Wrap up",
            translation="Concluir / Encerrar",
            phonetic="/ræp ʌp/",
            example_sentence="Let's wrap up the meeting five minutes early.",
            example_translation="Vamos encerrar a reunião cinco minutos mais cedo.",
        ),
        vocab(
            word="Follow up",
            translation="Dar retorno / Acompanhar",
            phonetic="/ˈfɑːloʊ ʌp/",
            example_sentence="I'll follow up with an email containing the timeline.",
            example_translation="Vou dar retorno com um e-mail contendo o cronograma.",
        ),
        vocab(
            word="Catch up",
            translation="Colocar em dia / Alcançar",
            phonetic="/kætʃ ʌp/",
            example_sentence="After vacation, I spent Monday catching up on messages.",
            example_translation="Depois das férias, passei a segunda colocando mensagens em dia.",
        ),
        vocab(
            word="Carry out",
            translation="Executar / Realizar (pesquisa, plano)",
            phonetic="/ˈkæri aʊt/",
            example_sentence="The lab carried out three independent trials.",
            example_translation="O laboratório realizou três testes independentes.",
        ),
        vocab(
            word="Bring up",
            translation="Mencionar / Trazer à tona",
            phonetic="/brɪŋ ʌp/",
            example_sentence="Thanks for bringing up the accessibility issue early.",
            example_translation="Obrigado por levantar a questão de acessibilidade cedo.",
        ),
        vocab(
            word="Step up",
            translation="Assumir protagonismo / Intensificar",
            phonetic="/step ʌp/",
            example_sentence="Claire stepped up when the project needed a coordinator.",
            example_translation="Claire assumiu a frente quando o projeto precisou de coordenação.",
        ),
    ],
    exercises=[
        ex_dl(
            eid="en11_2_1",
            prompt_pt="Responda ao colega combinando os próximos passos:",
            prompt_en="Reply to your teammate agreeing on next steps:",
            speaker_name="Tom",
            speaker_voice_id=7,
            source_text="We've covered every agenda item—should we wrap up and send the notes?",
            audio_text="We've covered every agenda item—should we wrap up and send the notes?",
            reply_prefix="You:",
            options=[
                "Sounds good! I'll wrap up my section and follow up with everyone by five.",
                "No, I ran into the notes and turned them down.",
                "Yes, please carry out the chair from the kitchen.",
            ],
            correct_answer="Sounds good! I'll wrap up my section and follow up with everyone by five.",
        ),
        ex_fb(
            eid="en11_2_2",
            prompt_pt="Escolha o phrasal verb adequado para colocar tarefas em dia:",
            prompt_en="Choose the right phrasal verb for getting back on track:",
            source_text="Let's grab coffee soon—I'd love to ___ on everything you've been working on.",
            options=["catch up", "turn down", "put off", "cut off"],
            correct_answer="catch up",
            audio_text="Let's grab coffee soon—I'd love to catch up on everything you've been working on.",
            explanation_pt="'Catch up on something' significa atualizar-se sobre notícias, trabalho ou conversas.",
            explanation_en="'Catch up on something' means bringing yourself up to date with news or tasks.",
        ),
        ex_wb(
            eid="en11_2_3",
            prompt_pt="Monte em inglês: \"Quem mencionou esse problema ontem?\"",
            prompt_en="Build in English: \"Who brought up that issue yesterday?\"",
            source_text="Quem mencionou esse problema ontem?",
            word_bank=["that", "yesterday", "brought", "Who", "up", "issue", "down", "carried"],
            accepted_answers=[
                "Who brought up that issue yesterday",
                "Who brought up that issue yesterday?",
            ],
            audio_text="Who brought up that issue yesterday?",
        ),
        ex_lt(
            eid="en11_2_4",
            prompt_pt="Ouça a instrução de trabalho e digite-a:",
            prompt_en="Listen to the workplace update and type it:",
            audio_text="Please follow up once the team carries out the test.",
            accepted_answers=[
                "Please follow up once the team carries out the test.",
                "Please follow up once the team carries out the test",
            ],
        ),
        ex_sp(
            eid="en11_2_5",
            prompt_pt="Fale esta frase comum no fim de reuniões:",
            prompt_en="Speak this common end-of-meeting phrase:",
            source_text="Let's wrap up here and catch up next Tuesday.",
            audio_text="Let's wrap up here and catch up next Tuesday.",
            phonetic="/lets ræp ʌp hɪr ænd kætʃ ʌp nekst ˈtuːzdeɪ/",
            accepted_answers=[
                "let's wrap up here and catch up next tuesday",
                "Let's wrap up here and catch up next Tuesday.",
            ],
        ),
        ex_tt(
            eid="en11_2_6",
            prompt_pt="Traduza para o inglês: \"Vou dar retorno amanhã.\"",
            prompt_en="Translate into English: \"I'll follow up tomorrow.\"",
            source_text="Vou dar retorno amanhã.",
            accepted_answers=[
                "I'll follow up tomorrow",
                "I'll follow up tomorrow.",
                "I will follow up tomorrow",
                "I will follow up tomorrow.",
            ],
            hint_pt="Use 'follow up'.",
            hint_en="Use 'follow up'.",
        ),
    ],
)

_u11_l3 = lesson(
    lid="en_u11_l3",
    title_pt="Expressões Idiomáticas Naturais",
    title_en="Natural Idioms",
    icon="target_quest",
    xp_reward=45,
    kind="skill",
    vocab_items=[
        vocab(
            word="Cut corners",
            translation="Pegar atalhos (comprometendo a qualidade)",
            phonetic="/kʌt ˈkɔːrnərz/",
            example_sentence="They cut corners on safety checks and paid the price.",
            example_translation="Eles pegaram atalhos nas checagens de segurança e pagaram o preço.",
        ),
        vocab(
            word="Call it a day",
            translation="Encerrar por hoje / Dar o dia por terminado",
            phonetic="/kɔːl ɪt ə deɪ/",
            example_sentence="We've fixed every bug—let's call it a day!",
            example_translation="Corrigimos todos os bugs — vamos encerrar por hoje!",
        ),
        vocab(
            word="On the same page",
            translation="Alinhados / Na mesma sintonia",
            phonetic="/ɑːn ðə seɪm peɪdʒ/",
            example_sentence="Before launching, let's make sure everyone is on the same page.",
            example_translation="Antes de lançar, vamos garantir que todos estejam alinhados.",
        ),
        vocab(
            word="Hit the nail on the head",
            translation="Acertar em cheio",
            phonetic="/hɪt ðə neɪl ɑːn ðə hed/",
            example_sentence="Maya hit the nail on the head with that diagnosis.",
            example_translation="Maya acertou em cheio com esse diagnóstico.",
        ),
        vocab(
            word="Out of the blue",
            translation="Do nada / Sem aviso",
            phonetic="/aʊt ʌv ðə bluː/",
            example_sentence="An old friend texted me out of the blue.",
            example_translation="Um velho amigo me mandou mensagem do nada.",
        ),
        vocab(
            word="Get the hang of",
            translation="Pegar o jeito de",
            phonetic="/ɡet ðə hæŋ ʌv/",
            example_sentence="Once you get the hang of phrasal verbs, speaking flows.",
            example_translation="Assim que você pega o jeito dos phrasal verbs, a fala flui.",
        ),
    ],
    exercises=[
        ex_mc(
            eid="en11_3_1",
            prompt_pt="O que significa dizer 'Don't cut corners on testing'?",
            prompt_en="What does 'Don't cut corners on testing' mean?",
            source_text="Our engineer warned us not to cut corners before release.",
            options=[
                "Não pular etapas essenciais apenas para terminar mais rápido ou barato",
                "Cortar as bordas do papel antes de imprimir o relatório",
                "Mudar o escritório para a esquina da rua principal",
            ],
            correct_answer="Não pular etapas essenciais apenas para terminar mais rápido ou barato",
            audio_text="Our engineer warned us not to cut corners before release.",
            explanation_pt="'Cut corners' sempre tem sentido negativo de economizar esforço às custas da qualidade.",
            explanation_en="'Cut corners' warns against sacrificing quality for speed or cost.",
        ),
        ex_fb(
            eid="en11_3_2",
            prompt_pt="Complete a expressão idiomática de alinhamento:",
            prompt_en="Complete the idiom for shared understanding:",
            source_text="Let's review the goals quickly so we're all on the same ___.",
            options=["page", "corner", "nail", "blue"],
            correct_answer="page",
            audio_text="Let's review the goals quickly so we're all on the same page.",
        ),
        ex_wb(
            eid="en11_3_3",
            prompt_pt="Monte em inglês: \"São sete horas; vamos encerrar por hoje.\"",
            prompt_en="Build in English: \"It's seven o'clock; let's call it a day.\"",
            source_text="São sete horas; vamos encerrar por hoje.",
            word_bank=["day", "seven", "call", "a", "It's", "let's", "o'clock", "it", "page", "night"],
            accepted_answers=[
                "It's seven o'clock let's call it a day",
                "It's seven o'clock; let's call it a day.",
            ],
            audio_text="It's seven o'clock; let's call it a day.",
        ),
        ex_ls(
            eid="en11_3_4",
            prompt_pt="Ouça e escolha o sentido correto de 'out of the blue':",
            prompt_en="Listen and select what 'out of the blue' means here:",
            audio_text="Out of the blue, the director offered our team a spot in the festival.",
            options=[
                "Inesperadamente, sem nenhum aviso prévio",
                "Depois de meses de negociação formal",
                "Por causa do céu azul no dia da estreia",
            ],
            correct_answer="Inesperadamente, sem nenhum aviso prévio",
        ),
        ex_tt(
            eid="en11_3_5",
            prompt_pt="Traduza para o inglês usando o idioma: \"Você acertou em cheio!\"",
            prompt_en="Translate using the idiom: \"You hit the nail on the head!\"",
            source_text="Você acertou em cheio!",
            accepted_answers=[
                "You hit the nail on the head",
                "You hit the nail on the head!",
                "You've hit the nail on the head",
                "You've hit the nail on the head!",
            ],
            hint_pt="Pense em prego ('nail') e cabeça ('head')...",
            hint_en="Think of 'nail' and 'head'...",
        ),
        ex_mp(
            eid="en11_3_6",
            prompt_pt="Associe cada expressão idiomática ao seu sentido real:",
            prompt_en="Match each idiom to its real meaning:",
            pairs=[
                ("Cut corners", "Pular etapas / baratear com risco"),
                ("Call it a day", "Parar de trabalhar por hoje"),
                ("On the same page", "Totalmente alinhados"),
                ("Out of the blue", "Completamente do nada"),
                ("Get the hang of", "Pegar o jeito de"),
            ],
        ),
        ex_sp(
            eid="en11_3_7",
            prompt_pt="Diga esta frase animadora em voz alta:",
            prompt_en="Say this encouraging idiom aloud:",
            source_text="Once you get the hang of it, everything clicks.",
            audio_text="Once you get the hang of it, everything clicks.",
            phonetic="/wʌns juː ɡet ðə hæŋ ʌv ɪt ˈevriθɪŋ klɪks/",
            accepted_answers=[
                "once you get the hang of it everything clicks",
                "Once you get the hang of it, everything clicks.",
            ],
        ),
    ],
)

_u11_l4 = lesson(
    lid="en_u11_l4",
    title_pt="Colocações Essenciais",
    title_en="Essential Collocations",
    icon="book_guide",
    xp_reward=45,
    kind="skill",
    vocab_items=[
        vocab(
            word="Make sense",
            translation="Fazer sentido",
            phonetic="/meɪk sens/",
            example_sentence="Your timeline makes sense given our team size.",
            example_translation="Seu cronograma faz sentido considerando o tamanho da equipe.",
        ),
        vocab(
            word="Do a favor",
            translation="Fazer um favor",
            phonetic="/duː ə ˈfeɪvər/",
            example_sentence="Could you do me a quick favor before heading out?",
            example_translation="Você poderia me fazer um favor rápido antes de sair?",
        ),
        vocab(
            word="Heavy rain",
            translation="Chuva forte",
            phonetic="/ˈhevi reɪn/",
            example_sentence="Heavy rain flooded the avenue during rush hour.",
            example_translation="Chuva forte alagou a avenida durante a hora do rush.",
        ),
        vocab(
            word="Make progress",
            translation="Fazer progresso / Avançar",
            phonetic="/meɪk ˈprɑːɡres/",
            example_sentence="We are finally making steady progress on pronunciation.",
            example_translation="Finalmente estamos fazendo progresso constante na pronúncia.",
        ),
        vocab(
            word="Pay attention",
            translation="Prestar atenção",
            phonetic="/peɪ əˈtenʃən/",
            example_sentence="Pay attention to how native speakers link words.",
            example_translation="Preste atenção em como nativos conectam as palavras.",
        ),
        vocab(
            word="Take a break",
            translation="Fazer uma pausa",
            phonetic="/teɪk ə breɪk/",
            example_sentence="Let's take a ten-minute break and come back fresh.",
            example_translation="Vamos fazer uma pausa de dez minutos e voltar renovados.",
        ),
    ],
    exercises=[
        ex_mc(
            eid="en11_4_1",
            prompt_pt="Qual combinação soa 100% natural para um falante nativo?",
            prompt_en="Which collocation sounds 100% natural to a native speaker?",
            source_text="The forecast warns of ___ all evening.",
            options=[
                "heavy rain",
                "strong rain",
                "big rain",
                "hardly rain",
            ],
            correct_answer="heavy rain",
            audio_text="The forecast warns of heavy rain all evening.",
            explanation_pt="Em inglês, chuva e trânsito intensos usam 'heavy' ('heavy rain', 'heavy traffic'), não 'strong'.",
            explanation_en="English pairs intense weather and traffic with 'heavy' ('heavy rain', 'heavy traffic').",
        ),
        ex_fb(
            eid="en11_4_2",
            prompt_pt="Escolha entre 'make' e 'do' para esta frase:",
            prompt_en="Choose between 'make' and 'do' for this sentence:",
            source_text="Could you ___ me a favor and double-check these figures?",
            options=["do", "make", "take", "pay"],
            correct_answer="do",
            audio_text="Could you do me a favor and double-check these figures?",
            explanation_pt="Favor e tarefas usam 'do': 'do someone a favor'. Já 'sentido' e 'progresso' usam 'make'.",
            explanation_en="Always say 'do someone a favor', whereas 'make' pairs with 'sense' and 'progress'.",
        ),
        ex_wb(
            eid="en11_4_3",
            prompt_pt="Monte em inglês: \"Essa explicação realmente faz sentido.\"",
            prompt_en="Build in English: \"That explanation really makes sense.\"",
            source_text="Essa explicação realmente faz sentido.",
            word_bank=["sense", "That", "makes", "really", "explanation", "does", "takes"],
            accepted_answers=[
                "That explanation really makes sense",
                "That explanation really makes sense.",
            ],
            audio_text="That explanation really makes sense.",
        ),
        ex_lt(
            eid="en11_4_4",
            prompt_pt="Ouça e digite o conselho em inglês:",
            prompt_en="Listen and type the advice in English:",
            audio_text="Pay attention to detail and make steady progress every week.",
            accepted_answers=[
                "Pay attention to detail and make steady progress every week.",
                "Pay attention to detail and make steady progress every week",
            ],
        ),
        ex_dl(
            eid="en11_4_5",
            prompt_pt="Complete o diálogo escolhendo a colocação natural:",
            prompt_en="Complete the dialogue with the natural collocation:",
            speaker_name="Claire",
            speaker_voice_id=2,
            source_text="We've been reviewing slides for three hours straight. How are you holding up?",
            audio_text="We've been reviewing slides for three hours straight. How are you holding up?",
            reply_prefix="You:",
            options=[
                "Honestly, my focus is fading—let's take a quick break.",
                "Let's make a favor and do a break.",
                "Let's pay a break and do sense.",
            ],
            correct_answer="Honestly, my focus is fading—let's take a quick break.",
        ),
        ex_sp(
            eid="en11_4_6",
            prompt_pt="Pratique duas colocações essenciais na mesma frase:",
            prompt_en="Practice two essential collocations in one sentence:",
            source_text="Do me a favor and pay attention to the deadline.",
            audio_text="Do me a favor and pay attention to the deadline.",
            phonetic="/duː miː ə ˈfeɪvər ænd peɪ əˈtenʃən tuː ðə ˈdedlaɪn/",
            accepted_answers=[
                "do me a favor and pay attention to the deadline",
                "Do me a favor and pay attention to the deadline.",
            ],
        ),
    ],
)

_u11_l5 = lesson(
    lid="en_u11_l5",
    title_pt="Treino de Fluência Nativa",
    title_en="Native Fluency Drill",
    icon="double_xp",
    xp_reward=60,
    kind="review",
    vocab_items=[
        vocab(
            word="Keep track of",
            translation="Acompanhar / Manter controle de",
            phonetic="/kiːp træk ʌv/",
            example_sentence="Use one shared board to keep track of open tasks.",
            example_translation="Use um quadro compartilhado para acompanhar as tarefas abertas.",
        ),
        vocab(
            word="Pull off",
            translation="Conseguir realizar (algo difícil)",
            phonetic="/pʊl ɔːf/",
            example_sentence="Nobody thought they could pull off a live launch in a week.",
            example_translation="Ninguém achava que eles conseguiriam fazer um lançamento ao vivo em uma semana.",
        ),
        vocab(
            word="In the loop",
            translation="Atualizado / Por dentro",
            phonetic="/ɪn ðə luːp/",
            example_sentence="Keep Maya in the loop if the schedule shifts.",
            example_translation="Mantenha a Maya por dentro se o cronograma mudar.",
        ),
        vocab(
            word="Break the ice",
            translation="Quebrar o gelo",
            phonetic="/breɪk ði aɪs/",
            example_sentence="A warm joke helped break the ice at the workshop.",
            example_translation="Uma piada leve ajudou a quebrar o gelo na oficina.",
        ),
        vocab(
            word="Make up one's mind",
            translation="Decidir-se",
            phonetic="/meɪk ʌp wʌnz maɪnd/",
            example_sentence="Have you made up your mind about the design?",
            example_translation="Você já se decidiu sobre o design?",
        ),
    ],
    exercises=[
        ex_wb(
            eid="en11_5_1",
            prompt_pt="Monte em inglês: \"Não posso me decidir antes de descobrir os custos.\"",
            prompt_en="Build in English: \"I can't make up my mind before I figure out the costs.\"",
            source_text="Não posso me decidir antes de descobrir os custos.",
            word_bank=[
                "costs",
                "can't",
                "I",
                "mind",
                "before",
                "up",
                "make",
                "figure",
                "I",
                "out",
                "the",
                "my",
                "do",
                "off",
            ],
            accepted_answers=[
                "I can't make up my mind before I figure out the costs",
                "I can't make up my mind before I figure out the costs.",
            ],
            audio_text="I can't make up my mind before I figure out the costs.",
        ),
        ex_fb(
            eid="en11_5_2",
            prompt_pt="Complete com a expressão certa para manter alguém informado:",
            prompt_en="Complete with the right idiom for keeping someone informed:",
            source_text="Please copy Leo on that thread so he stays ___.",
            options=["in the loop", "out of the blue", "on the corner", "in the rain"],
            correct_answer="in the loop",
            audio_text="Please copy Leo on that thread so he stays in the loop.",
        ),
        ex_dl(
            eid="en11_5_3",
            prompt_pt="Escolha a resposta mais natural e idiomática para o Tom:",
            prompt_en="Pick the most natural idiomatic reply to Tom:",
            speaker_name="Tom",
            speaker_voice_id=7,
            source_text="I can't believe we pulled off the whole event despite the heavy rain!",
            audio_text="I can't believe we pulled off the whole event despite the heavy rain!",
            reply_prefix="You:",
            options=[
                "Right? Everyone stepped up, nobody cut corners, and now we can call it a day!",
                "Yes, we put off it and made a favor to the rain.",
                "True, we turned down the event and hit the head.",
            ],
            correct_answer="Right? Everyone stepped up, nobody cut corners, and now we can call it a day!",
        ),
        ex_ls(
            eid="en11_5_4",
            prompt_pt="Ouça e identifique a combinação correta de ideias:",
            prompt_en="Listen and select the accurate summary:",
            audio_text="To break the ice, Maya shared how she used to put off tough tasks until she kept track of them daily.",
            options=[
                "Maya quebrou o gelo contando como parou de adiar tarefas ao acompanhá-las todo dia.",
                "Maya adiou a reunião porque esqueceu o gelo do café.",
                "Maya disse que acompanhar tarefas diárias não faz sentido.",
            ],
            correct_answer="Maya quebrou o gelo contando como parou de adiar tarefas ao acompanhá-las todo dia.",
        ),
        ex_tt(
            eid="en11_5_5",
            prompt_pt="Traduza para o inglês: \"Não pegue atalhos; isso não faz sentido.\"",
            prompt_en="Translate into English: \"Don't cut corners; it doesn't make sense.\"",
            source_text="Não pegue atalhos; isso não faz sentido.",
            accepted_answers=[
                "Don't cut corners; it doesn't make sense.",
                "Don't cut corners; it doesn't make sense",
                "Don't cut corners, it doesn't make sense.",
                "Do not cut corners; it does not make sense.",
                "Don't cut corners; that doesn't make sense.",
            ],
            hint_pt="Use 'cut corners' e 'make sense'.",
            hint_en="Use 'cut corners' and 'make sense'.",
        ),
        ex_mp(
            eid="en11_5_6",
            prompt_pt="Revise expressões nativas da Unidade 11:",
            prompt_en="Review native expressions from Unit 11:",
            pairs=[
                ("Keep track of", "Manter controle de"),
                ("Pull off", "Conseguir realizar algo difícil"),
                ("In the loop", "Por dentro / Atualizado"),
                ("Break the ice", "Quebrar o gelo"),
                ("Make up your mind", "Decidir-se"),
            ],
        ),
        ex_sp(
            eid="en11_5_7",
            prompt_pt="Fale com naturalidade sobre trabalho em equipe:",
            prompt_en="Speak naturally about teamwork:",
            source_text="Keep everyone in the loop so we stay on the same page.",
            audio_text="Keep everyone in the loop so we stay on the same page.",
            phonetic="/kiːp ˈevriwʌn ɪn ðə luːp soʊ wiː steɪ ɑːn ðə seɪm peɪdʒ/",
            accepted_answers=[
                "keep everyone in the loop so we stay on the same page",
                "Keep everyone in the loop so we stay on the same page.",
            ],
        ),
    ],
)

_u11_story = story(
    sid="en_story_11",
    title_pt="Sem Atalhos no Projeto",
    title_en="No Cutting Corners on the Project",
    subtitle_pt="Tom e Maya precisam finalizar um protótipo antes do prazo sem sacrificar a qualidade.",
    subtitle_en="Tom and Maya must wrap up a prototype before deadline without sacrificing quality.",
    icon="pencil",
    duration_min=4,
    xp_reward=50,
    lines=[
        story_nar(
            sid="ens11_1",
            text="It is Thursday at six p.m. Heavy rain taps against the studio windows while Tom and Maya race to wrap up their prototype.",
            translation_pt="É quinta-feira às seis da tarde. Chuva forte bate nas janelas do estúdio enquanto Tom e Maya correm para concluir seu protótipo.",
            translation_en="It is Thursday at six p.m. Heavy rain taps against the studio windows while Tom and Maya race to wrap up their prototype.",
        ),
        story_dlg(
            sid="ens11_2",
            speaker="Tom",
            avatar="avatar_tom",
            text="I've been trying to figure out this audio bug for an hour. Should we put off testing the mobile view until tomorrow?",
            translation_pt="Estou tentando descobrir esse bug de áudio há uma hora. Devemos adiar o teste da versão móvel para amanhã?",
            translation_en="I've been trying to figure out this audio bug for an hour. Should we put off testing the mobile view until tomorrow?",
        ),
        story_dlg(
            sid="ens11_3",
            speaker="Maya",
            avatar="avatar_maya",
            text="Honestly, that doesn't make sense. If we cut corners on testing now, the demo could crash during tomorrow's review.",
            translation_pt="Sinceramente, isso não faz sentido. Se pegarmos atalhos nos testes agora, a demonstração pode travar na revisão de amanhã.",
            translation_en="Honestly, that doesn't make sense. If we cut corners on testing now, the demo could crash during tomorrow's review.",
        ),
        story_q(
            sid="ens11_q1",
            question_pt="Por que Maya discorda de adiar o teste da versão móvel?",
            question_en="Why does Maya disagree with putting off mobile testing?",
            options=[
                "Porque ela quer ir embora antes da chuva parar",
                "Porque pegar atalhos nos testes pode fazer a demo travar na apresentação",
                "Porque o protótipo só funciona em computadores antigos",
            ],
            correct_index=1,
        ),
        story_dlg(
            sid="ens11_4",
            speaker="Tom",
            avatar="avatar_tom",
            text="You hit the nail on the head. Do me a favor and check the login screen while I run through the audio logs one more time.",
            translation_pt="Você acertou em cheio. Me faça um favor e cheque a tela de login enquanto eu reviso os logs de áudio mais uma vez.",
            translation_en="You hit the nail on the head. Do me a favor and check the login screen while I run through the audio logs one more time.",
        ),
        story_dlg(
            sid="ens11_5",
            speaker="Maya",
            avatar="avatar_maya",
            text="Wait—I just came up with a fix! A single outdated library caused the glitch. Let's keep Claire in the loop and update it.",
            translation_pt="Espera — acabei de ter uma solução! Uma única biblioteca desatualizada causou a falha. Vamos manter a Claire por dentro e atualizá-la.",
            translation_en="Wait—I just came up with a fix! A single outdated library caused the glitch. Let's keep Claire in the loop and update it.",
        ),
        story_dlg(
            sid="ens11_6",
            speaker="Tom",
            avatar="avatar_tom",
            text="Brilliant! Everything runs smoothly now. Are we on the same page about who presents each slide tomorrow?",
            translation_pt="Brilhante! Tudo roda perfeitamente agora. Estamos alinhados sobre quem apresenta cada slide amanhã?",
            translation_en="Brilliant! Everything runs smoothly now. Are we on the same page about who presents each slide tomorrow?",
        ),
        story_q(
            sid="ens11_q2",
            question_pt="Como Maya e Tom resolveram o bug de áudio?",
            question_en="How did Maya and Tom fix the audio bug?",
            options=[
                "Eles desistiram da apresentação e foram para casa",
                "Maya descobriu que uma biblioteca desatualizada causava a falha e a atualizou",
                "Tom desligou todo o áudio do aplicativo",
            ],
            correct_index=1,
        ),
        story_dlg(
            sid="ens11_7",
            speaker="Maya",
            avatar="avatar_maya",
            text="Yes! I'll follow up with Claire on the way out, and then we can finally call it a day.",
            translation_pt="Sim! Vou dar retorno para a Claire na saída e, depois, finalmente podemos encerrar por hoje.",
            translation_en="Yes! I'll follow up with Claire on the way out, and then we can finally call it a day.",
        ),
        story_match(
            sid="ens11_match",
            pairs=[
                ("Wrap up", "Concluir / Encerrar"),
                ("Cut corners", "Pegar atalhos sem qualidade"),
                ("Make sense", "Fazer sentido"),
                ("On the same page", "Alinhados"),
                ("Call it a day", "Encerrar por hoje"),
            ],
        ),
    ],
)

u11 = unit(
    uid="en_u11",
    number=11,
    section=SECTION_NUM,
    section_title_pt=SECTION_TITLE_PT,
    section_title_en=SECTION_TITLE_EN,
    cefr=CEFR_LEVEL,
    title_pt="Phrasal Verbs & Expressões Nativas",
    title_en="Phrasal Verbs & Native Idioms",
    subtitle_pt="Fale com naturalidade usando phrasal verbs do dia a dia, expressões idiomáticas e colocações reais.",
    subtitle_en="Speak naturally with everyday phrasal verbs, native idioms, and real collocations.",
    theme_color="#EA580C",
    chest_id="en_u11_chest",
    guidebook=_u11_guidebook,
    story=_u11_story,
    lessons=[_u11_l1, _u11_l2, _u11_l3, _u11_l4, _u11_l5],
)

# ---------------------------------------------------------------------------
# Unit 12: Cultura, Mídia & Maestria
# ---------------------------------------------------------------------------

_u12_guidebook = guidebook(
    overview_pt=(
        "Na reta final rumo ao domínio B2, a forma como você estrutura suas frases "
        "cria impacto retórico. Você vai dominar inversões enfáticas ('Not only did we...', "
        "'Rarely have I...'), orações clivadas ('What surprised me was...'), vocabulário "
        "refinado de mídia e críticas, a terceira condicional para hipóteses no passado "
        "('If we had left earlier, we wouldn't have missed...') e humor narrativo."
    ),
    overview_en=(
        "In the capstone stretch of B2 mastery, sentence architecture creates rhetorical "
        "impact. You will master emphatic inversion ('Not only did we...', 'Rarely have I...'), "
        "cleft sentences ('What surprised me was...'), nuanced media review vocabulary, "
        "the third conditional for past hypotheticals ('If we had left earlier, we wouldn't "
        "have missed...'), and engaging storytelling with humor."
    ),
    tips=[
        tip(
            title_pt="Inversão enfática e orações clivadas (Clefts)",
            title_en="Emphatic inversion and cleft sentences",
            body_pt=(
                "Quando um advérbio negativo ou restritivo abre a frase ('Not only', 'Never', "
                "'Rarely'), invertemos o auxiliar antes do sujeito, como numa pergunta: "
                "'Not only did we arrive early, we also got front-row seats.' Para destacar o "
                "ponto principal, use clivadas com What: 'What amazed me was the score.'"
            ),
            body_en=(
                "When a negative or restrictive adverbial opens a sentence ('Not only', "
                "'Never', 'Rarely'), invert the auxiliary before the subject as in a question: "
                "'Not only did we arrive early, we also got front-row seats.' To spotlight the "
                "key focus, use a What-cleft: 'What amazed me was the score.'"
            ),
        ),
        tip(
            title_pt="Terceira Condicional sem erros comuns",
            title_en="Third Conditional without the classic trap",
            body_pt=(
                "Para imaginar um passado alternativo ou expressar arrependimento, use "
                "'If + Past Perfect (had + particípio), would have + particípio': "
                "'If we had left earlier, we wouldn't have missed the opening.' "
                "Atenção: NUNCA coloque 'would have' dentro da cláusula com 'if'!"
            ),
            body_en=(
                "To imagine an alternate past or express regret, use 'If + Past Perfect "
                "(had + past participle), would have + past participle': 'If we had left "
                "earlier, we wouldn't have missed the opening.' Watch out: NEVER put "
                "'would have' inside the 'if' clause!"
            ),
        ),
        tip(
            title_pt="Críticas culturais precisas e ritmo narrativo",
            title_en="Sharp cultural reviews and narrative pacing",
            body_pt=(
                "Substitua adjetivos genéricos como 'good' ou 'bad' por termos precisos: "
                "'thought-provoking' (instigante), 'gripping' (envolvente) ou 'overrated' "
                "(superestimado). Ao contar anedotas, conecte reviravoltas com 'To make "
                "matters worse' e 'Long story short'."
            ),
            body_en=(
                "Replace generic adjectives like 'good' or 'bad' with vivid terms: "
                "'thought-provoking', 'gripping', or 'overrated'. When telling anecdotes, "
                "pace twists cleanly with 'To make matters worse' and 'Long story short'."
            ),
        ),
    ],
    key_phrases=[
        phrase(
            target="Not only did the documentary move us, it sparked a lively Q&A.",
            phonetic="/nɑːt ˈoʊnli dɪd ðə ˌdɑːkjəˈmentəri muːv ʌs ɪt spɑːrkt ə ˈlaɪvli kjuː ænd eɪ/",
            translation_pt="O documentário não só nos emocionou, como também gerou um debate animado.",
            translation_en="Not only did the documentary move us, it sparked a lively Q&A.",
        ),
        phrase(
            target="What surprised me most was how natural the dialogue felt.",
            phonetic="/wʌt sərˈpraɪzd miː moʊst wʌz haʊ ˈnætʃrəl ðə ˈdaɪəlɔːɡ felt/",
            translation_pt="O que mais me surpreendeu foi o quão natural o diálogo soou.",
            translation_en="What surprised me most was how natural the dialogue felt.",
        ),
        phrase(
            target="If we had left earlier, we wouldn't have missed the opening scene.",
            phonetic="/ɪf wiː hæd left ˈɜːrliər wiː ˈwʊdənt hæv mɪst ði ˈoʊpənɪŋ siːn/",
            translation_pt="Se tivéssemos saído mais cedo, não teríamos perdido a cena de abertura.",
            translation_en="If we had left earlier, we wouldn't have missed the opening scene.",
        ),
        phrase(
            target="Rarely have I seen a film live up to the hype like this.",
            phonetic="/ˈrerli hæv aɪ siːn ə fɪlm lɪv ʌp tuː ðə haɪp laɪk ðɪs/",
            translation_pt="Raramente vi um filme corresponder tanto às expectativas quanto este.",
            translation_en="Rarely have I seen a film live up to the hype like this.",
        ),
        phrase(
            target="To make matters worse, the projector froze right before the climax.",
            phonetic="/tuː meɪk ˈmætərz wɜːrs ðə prəˈdʒektər froʊz raɪt bɪˈfɔːr ðə ˈklaɪmæks/",
            translation_pt="Para piorar as coisas, o projetor travou bem antes do clímax.",
            translation_en="To make matters worse, the projector froze right before the climax.",
        ),
        phrase(
            target="In hindsight, every setback taught us something worth keeping.",
            phonetic="/ɪn ˈhaɪndsaɪt ˈevri ˈsetbæk tɔːt ʌs ˈsʌmθɪŋ wɜːrθ ˈkiːpɪŋ/",
            translation_pt="Olhando para trás, cada contratempo nos ensinou algo que valeu guardar.",
            translation_en="In hindsight, every setback taught us something worth keeping.",
        ),
    ],
)

_u12_l1 = lesson(
    lid="en_u12_l1",
    title_pt="Narrativa & Ênfase",
    title_en="Storytelling & Emphasis",
    icon="spark",
    xp_reward=50,
    kind="skill",
    vocab_items=[
        vocab(
            word="Not only did",
            translation="Não apenas... (inversão enfática)",
            phonetic="/nɑːt ˈoʊnli dɪd/",
            example_sentence="Not only did she direct the film, she also edited it.",
            example_translation="Ela não apenas dirigiu o filme, como também o editou.",
        ),
        vocab(
            word="What surprised me was",
            translation="O que me surpreendeu foi",
            phonetic="/wʌt sərˈpraɪzd miː wʌz/",
            example_sentence="What surprised me was the quiet ending.",
            example_translation="O que me surpreendeu foi o final silencioso.",
        ),
        vocab(
            word="Rarely have I",
            translation="Raramente eu...",
            phonetic="/ˈrerli hæv aɪ/",
            example_sentence="Rarely have I heard such an honest interview.",
            example_translation="Raramente ouvi uma entrevista tão honesta.",
        ),
        vocab(
            word="All of a sudden",
            translation="De repente / Subitamente",
            phonetic="/ɔːl ʌv ə ˈsʌdən/",
            example_sentence="All of a sudden, the lights dimmed and the choir began.",
            example_translation="De repente, as luzes diminuíram e o coro começou.",
        ),
        vocab(
            word="Turn out",
            translation="Acabar sendo / Revelar-se",
            phonetic="/tɜːrn aʊt/",
            example_sentence="The modest indie short turned out to be the festival favorite.",
            example_translation="O curta independente modesto acabou sendo o favorito do festival.",
        ),
        vocab(
            word="Highlight",
            translation="Ponto alto / Destaque",
            phonetic="/ˈhaɪlaɪt/",
            example_sentence="Meeting the composer was the highlight of the evening.",
            example_translation="Conhecer o compositor foi o ponto alto da noite.",
        ),
    ],
    exercises=[
        ex_mc(
            eid="en12_1_1",
            prompt_pt="Qual frase aplica corretamente a inversão após 'Not only'?",
            prompt_en="Which sentence correctly applies inversion after 'Not only'?",
            source_text="Escolha a estrutura enfática correta no passado:",
            options=[
                "Not only did we finish on schedule, we also stayed under budget.",
                "Not only we finished on schedule, we also stayed under budget.",
                "Not only did we finished on schedule, we also stayed under budget.",
                "Not only had finished we on schedule, we stayed under budget.",
            ],
            correct_answer="Not only did we finish on schedule, we also stayed under budget.",
            audio_text="Not only did we finish on schedule, we also stayed under budget.",
            explanation_pt="Após 'Not only' no início da frase, usamos 'did + sujeito + verbo no infinitivo sem to'.",
            explanation_en="After opening with 'Not only', invert with 'did + subject + base verb'.",
        ),
        ex_wb(
            eid="en12_1_2",
            prompt_pt="Monte em inglês: \"O que me surpreendeu foi o final.\"",
            prompt_en="Build in English: \"What surprised me was the ending.\"",
            source_text="O que me surpreendeu foi o final.",
            word_bank=["ending", "What", "was", "me", "surprised", "the", "did", "what's"],
            accepted_answers=[
                "What surprised me was the ending",
                "What surprised me was the ending.",
            ],
            audio_text="What surprised me was the ending.",
        ),
        ex_fb(
            eid="en12_1_3",
            prompt_pt="Complete a inversão enfática com 'Rarely':",
            prompt_en="Complete the emphatic inversion starting with 'Rarely':",
            source_text="Rarely ___ seen an audience applaud for five straight minutes.",
            options=["have I", "I have", "did I", "am I"],
            correct_answer="have I",
            audio_text="Rarely have I seen an audience applaud for five straight minutes.",
            explanation_pt="Com o particípio 'seen', invertemos 'have + I': 'Rarely have I seen...'.",
            explanation_en="With the past participle 'seen', invert 'have' and 'I': 'Rarely have I seen...'.",
        ),
        ex_ls(
            eid="en12_1_4",
            prompt_pt="Ouça o comentário e marque a interpretação fiel:",
            prompt_en="Listen to the comment and choose the accurate meaning:",
            audio_text="The rainy afternoon turned out to be the highlight of our trip.",
            options=[
                "A tarde chuvosa acabou se revelando o ponto alto da viagem.",
                "A chuva arruinou completamente o último dia de viagem.",
                "Eles cancelaram a viagem por causa da previsão do tempo.",
            ],
            correct_answer="A tarde chuvosa acabou se revelando o ponto alto da viagem.",
        ),
        ex_sp(
            eid="en12_1_5",
            prompt_pt="Pratique a ênfase em voz alta:",
            prompt_en="Speak this emphatic sentence aloud:",
            source_text="Not only did we learn a lot, we made lifelong friends.",
            audio_text="Not only did we learn a lot, we made lifelong friends.",
            phonetic="/nɑːt ˈoʊnli dɪd wiː lɜːrn ə lɑːt wiː meɪd ˈlaɪflɔːŋ frendz/",
            accepted_answers=[
                "not only did we learn a lot we made lifelong friends",
                "Not only did we learn a lot, we made lifelong friends.",
            ],
        ),
        ex_mp(
            eid="en12_1_6",
            prompt_pt="Associe cada recurso narrativo à sua tradução:",
            prompt_en="Match each storytelling device to its Portuguese meaning:",
            pairs=[
                ("Not only did", "Não apenas..."),
                ("What surprised me was", "O que me surpreendeu foi"),
                ("Rarely have I", "Raramente eu..."),
                ("All of a sudden", "De repente"),
                ("Turn out", "Acabar sendo"),
            ],
        ),
    ],
)

_u12_l2 = lesson(
    lid="en_u12_l2",
    title_pt="Notícias, Cinema & Críticas",
    title_en="News, Cinema & Reviews",
    icon="music",
    xp_reward=50,
    kind="skill",
    vocab_items=[
        vocab(
            word="Thought-provoking",
            translation="Instigante / Que faz refletir",
            phonetic="/ˈθɔːt prəˈvoʊkɪŋ/",
            example_sentence="It was a thought-provoking documentary about urban water.",
            example_translation="Foi um documentário instigante sobre água urbana.",
        ),
        vocab(
            word="Overrated",
            translation="Superestimado(a)",
            phonetic="/ˌoʊvərˈreɪtɪd/",
            example_sentence="Honestly, I found the blockbuster slightly overrated.",
            example_translation="Sinceramente, achei o campeão de bilheteria um pouco superestimado.",
        ),
        vocab(
            word="Gripping",
            translation="Empolgante / De tirar o fôlego",
            phonetic="/ˈɡrɪpɪŋ/",
            example_sentence="The investigative series is gripping from the opening minute.",
            example_translation="A série investigativa é empolgante desde o primeiro minuto.",
        ),
        vocab(
            word="Cinematography",
            translation="Cinematografia / Fotografia de cinema",
            phonetic="/ˌsɪnəməˈtɑːɡrəfi/",
            example_sentence="Natural light elevated the film's cinematography.",
            example_translation="A luz natural elevou a fotografia do filme.",
        ),
        vocab(
            word="Plot twist",
            translation="Reviravolta na trama",
            phonetic="/plɑːt twɪst/",
            example_sentence="Don't spoil the plot twist in the third act!",
            example_translation="Não estrague a reviravolta do terceiro ato!",
        ),
        vocab(
            word="Live up to the hype",
            translation="Corresponder às expectativas / fama",
            phonetic="/lɪv ʌp tuː ðə haɪp/",
            example_sentence="Did the new album live up to the hype?",
            example_translation="O novo álbum correspondeu às expectativas?",
        ),
    ],
    exercises=[
        ex_mc(
            eid="en12_2_1",
            prompt_pt="Qual adjetivo descreve um filme ou reportagem que realmente faz o público pensar?",
            prompt_en="Which adjective describes a film or article that genuinely makes people think?",
            source_text="The panel praised the essay as ___ and deeply researched.",
            options=[
                "thought-provoking",
                "overrated",
                "predictable",
                "forgetful",
            ],
            correct_answer="thought-provoking",
            audio_text="The panel praised the essay as thought-provoking and deeply researched.",
        ),
        ex_fb(
            eid="en12_2_2",
            prompt_pt="Complete a expressão usada em críticas culturais:",
            prompt_en="Complete the common review expression:",
            source_text="Everyone talked about the show for months, and it truly lived ___ to the hype.",
            options=["up", "on", "out", "over"],
            correct_answer="up",
            audio_text="Everyone talked about the show for months, and it truly lived up to the hype.",
            explanation_pt="'Live up to the hype / expectations' significa atender ou superar a expectativa gerada.",
            explanation_en="'Live up to the hype' means fulfilling high expectations.",
        ),
        ex_wb(
            eid="en12_2_3",
            prompt_pt="Monte em inglês: \"A fotografia era linda, mas a trama parecia superestimada.\"",
            prompt_en="Build in English: \"The cinematography was gorgeous, yet the plot felt overrated.\"",
            source_text="A fotografia era linda, mas a trama parecia superestimada.",
            word_bank=[
                "overrated",
                "yet",
                "The",
                "was",
                "cinematography",
                "gorgeous",
                "plot",
                "felt",
                "the",
                "gripping",
                "boring",
            ],
            accepted_answers=[
                "The cinematography was gorgeous yet the plot felt overrated",
                "The cinematography was gorgeous, yet the plot felt overrated.",
            ],
            audio_text="The cinematography was gorgeous, yet the plot felt overrated.",
        ),
        ex_lt(
            eid="en12_2_4",
            prompt_pt="Ouça a crítica de cinema e digite-a:",
            prompt_en="Listen to the movie review and type it:",
            audio_text="That gripping plot twist caught the entire theater off guard.",
            accepted_answers=[
                "That gripping plot twist caught the entire theater off guard.",
                "That gripping plot twist caught the entire theater off guard",
                "That gripping plot twist caught the entire theatre off guard.",
                "That gripping plot twist caught the entire theatre off guard",
            ],
        ),
        ex_dl(
            eid="en12_2_5",
            prompt_pt="Responda à Claire dando uma crítica equilibrada:",
            prompt_en="Give Claire a balanced film review:",
            speaker_name="Claire",
            speaker_voice_id=2,
            source_text="Did the festival winner live up to the hype for you?",
            audio_text="Did the festival winner live up to the hype for you?",
            reply_prefix="You:",
            options=[
                "To be fair, the cinematography is gripping, even if the ending feels slightly overrated.",
                "Yes, the cinema was turning out into a heavy rain.",
                "No, I didn't cut corners on the plot twist.",
            ],
            correct_answer="To be fair, the cinematography is gripping, even if the ending feels slightly overrated.",
        ),
        ex_sp(
            eid="en12_2_6",
            prompt_pt="Pratique a pronúncia de 'thought-provoking' e 'cinematography':",
            prompt_en="Practice pronouncing 'thought-provoking' and 'cinematography':",
            source_text="The cinematography was gripping and the story felt thought-provoking.",
            audio_text="The cinematography was gripping and the story felt thought-provoking.",
            phonetic="/ðə ˌsɪnəməˈtɑːɡrəfi wʌz ˈɡrɪpɪŋ ænd ðə ˈstɔːri felt ˈθɔːt prəˈvoʊkɪŋ/",
            accepted_answers=[
                "the cinematography was gripping and the story felt thought-provoking",
                "the cinematography was gripping and the story felt thought provoking",
                "The cinematography was gripping and the story felt thought-provoking.",
            ],
        ),
    ],
)

_u12_l3 = lesson(
    lid="en_u12_l3",
    title_pt="Terceira Condicional & Arrependimentos",
    title_en="Third Conditional & Regrets",
    icon="clock",
    xp_reward=50,
    kind="skill",
    vocab_items=[
        vocab(
            word="If we had left earlier",
            translation="Se tivéssemos saído mais cedo",
            phonetic="/ɪf wiː hæd left ˈɜːrliər/",
            example_sentence="If we had left earlier, we would have caught the Q&A.",
            example_translation="Se tivéssemos saído mais cedo, teríamos pegado a sessão de perguntas.",
        ),
        vocab(
            word="Wouldn't have missed",
            translation="Não teríamos perdido",
            phonetic="/ˈwʊdənt hæv mɪst/",
            example_sentence="We wouldn't have missed the train with a ten-minute buffer.",
            example_translation="Não teríamos perdido o trem com uma folga de dez minutos.",
        ),
        vocab(
            word="In hindsight",
            translation="Olhando para trás / Com o benefício do tempo",
            phonetic="/ɪn ˈhaɪndsaɪt/",
            example_sentence="In hindsight, backing up the audio twice saved the shoot.",
            example_translation="Olhando para trás, fazer backup do áudio duas vezes salvou a gravação.",
        ),
        vocab(
            word="Regret",
            translation="Arrepender-se / Arrependimento",
            phonetic="/rɪˈɡret/",
            example_sentence="My only regret is not asking the director one more question.",
            example_translation="Meu único arrependimento é não ter feito mais uma pergunta à diretora.",
        ),
        vocab(
            word="Had I known",
            translation="Se eu soubesse (inversão formal)",
            phonetic="/hæd aɪ noʊn/",
            example_sentence="Had I known about the detour, I would have taken the subway.",
            example_translation="Se eu soubesse do desvio, teria pegado o metrô.",
        ),
    ],
    exercises=[
        ex_mc(
            eid="en12_3_1",
            prompt_pt="Qual frase aplica perfeitamente a Terceira Condicional?",
            prompt_en="Which sentence forms the Third Conditional accurately?",
            source_text="Falando de um atraso que já aconteceu ontem:",
            options=[
                "If we had left earlier, we wouldn't have missed the opening scene.",
                "If we would have left earlier, we hadn't missed the opening scene.",
                "If we left earlier, we wouldn't have missed the opening scene.",
                "If we had leave earlier, we wouldn't missed the opening scene.",
            ],
            correct_answer="If we had left earlier, we wouldn't have missed the opening scene.",
            audio_text="If we had left earlier, we wouldn't have missed the opening scene.",
            explanation_pt="Estrutura da 3ª condicional: 'If + sujeito + had + particípio, sujeito + would(n't) have + particípio'.",
            explanation_en="Third Conditional formula: 'If + subject + had + past participle, subject + would(n't) have + past participle'.",
        ),
        ex_fb(
            eid="en12_3_2",
            prompt_pt="Complete a reflexão sobre o passado:",
            prompt_en="Complete the reflection on the past:",
            source_text="If she ___ checked the mic battery, the interview wouldn't have cut out.",
            options=["had", "would", "has", "did"],
            correct_answer="had",
            audio_text="If she had checked the mic battery, the interview wouldn't have cut out.",
        ),
        ex_wb(
            eid="en12_3_3",
            prompt_pt="Monte em inglês: \"Se tivéssemos saído mais cedo, não teríamos perdido.\"",
            prompt_en="Build in English: \"If we had left earlier, we wouldn't have missed it.\"",
            source_text="Se tivéssemos saído mais cedo, não teríamos perdido.",
            word_bank=[
                "it",
                "earlier",
                "we",
                "wouldn't",
                "left",
                "If",
                "missed",
                "had",
                "have",
                "we",
                "would",
                "has",
            ],
            accepted_answers=[
                "If we had left earlier we wouldn't have missed it",
                "If we had left earlier, we wouldn't have missed it.",
            ],
            audio_text="If we had left earlier, we wouldn't have missed it.",
        ),
        ex_ls(
            eid="en12_3_4",
            prompt_pt="Ouça a frase com inversão condicional formal e escolha o sentido:",
            prompt_en="Listen to the inverted conditional and choose the meaning:",
            audio_text="Had I known the gallery closed at six, I would have booked morning tickets.",
            options=[
                "Se eu soubesse que a galeria fechava às seis, teria comprado ingressos pela manhã.",
                "Eu sabia que fechava às seis, então fui à noite mesmo assim.",
                "A galeria só abre às seis da manhã.",
            ],
            correct_answer="Se eu soubesse que a galeria fechava às seis, teria comprado ingressos pela manhã.",
            explanation_pt="'Had I known...' é uma forma elegante de dizer 'If I had known...'.",
            explanation_en="'Had I known...' is an inverted, formal equivalent of 'If I had known...'.",
        ),
        ex_tt(
            eid="en12_3_5",
            prompt_pt="Traduza para o inglês: \"Olhando para trás, eu teria aceitado o convite.\"",
            prompt_en="Translate into English: \"In hindsight, I would have accepted the invitation.\"",
            source_text="Olhando para trás, eu teria aceitado o convite.",
            accepted_answers=[
                "In hindsight, I would have accepted the invitation.",
                "In hindsight, I would have accepted the invitation",
                "In hindsight I would have accepted the invitation",
                "In hindsight, I'd have accepted the invitation.",
                "In hindsight, I would've accepted the invitation.",
            ],
            hint_pt="Comece com 'In hindsight...'",
            hint_en="Start with 'In hindsight...'",
        ),
        ex_mp(
            eid="en12_3_6",
            prompt_pt="Conecte as expressões de reflexão sobre o passado:",
            prompt_en="Match expressions for reflecting on the past:",
            pairs=[
                ("If we had left earlier", "Se tivéssemos saído mais cedo"),
                ("Wouldn't have missed", "Não teríamos perdido"),
                ("In hindsight", "Olhando para trás"),
                ("Had I known", "Se eu soubesse"),
                ("Regret", "Arrependimento"),
            ],
        ),
        ex_sp(
            eid="en12_3_7",
            prompt_pt="Fale a frase inteira com ritmo natural:",
            prompt_en="Speak the full third conditional sentence naturally:",
            source_text="If we had left earlier, we wouldn't have missed the flight.",
            audio_text="If we had left earlier, we wouldn't have missed the flight.",
            phonetic="/ɪf wiː hæd left ˈɜːrliər wiː ˈwʊdənt hæv mɪst ðə flaɪt/",
            accepted_answers=[
                "if we had left earlier we wouldn't have missed the flight",
                "If we had left earlier, we wouldn't have missed the flight.",
            ],
        ),
    ],
)

_u12_l4 = lesson(
    lid="en_u12_l4",
    title_pt="Contando Histórias & Humor",
    title_en="Storytelling & Humor",
    icon="mic_studio",
    xp_reward=50,
    kind="skill",
    vocab_items=[
        vocab(
            word="To make matters worse",
            translation="Para piorar as coisas",
            phonetic="/tuː meɪk ˈmætərz wɜːrs/",
            example_sentence="To make matters worse, my umbrella broke right outside the theater.",
            example_translation="Para piorar as coisas, meu guarda-chuva quebrou bem na frente do teatro.",
        ),
        vocab(
            word="Couldn't help laughing",
            translation="Não consegui segurar o riso",
            phonetic="/ˈkʊdənt help ˈlæfɪŋ/",
            example_sentence="When the cat walked across the stage, nobody could help laughing.",
            example_translation="Quando o gato cruzou o palco, ninguém conseguiu segurar o riso.",
        ),
        vocab(
            word="Long story short",
            translation="Resumindo a história",
            phonetic="/lɔːŋ ˈstɔːri ʃɔːrt/",
            example_sentence="Long story short, we arrived soaked but right on cue.",
            example_translation="Resumindo a história, chegamos encharcados, mas bem na hora.",
        ),
        vocab(
            word="Keep a straight face",
            translation="Manter a cara séria / Segurar o riso",
            phonetic="/kiːp ə streɪt feɪs/",
            example_sentence="It was impossible to keep a straight face during the blooper.",
            example_translation="Foi impossível manter a cara séria durante o erro de gravação.",
        ),
        vocab(
            word="Take with a grain of salt",
            translation="Levar com cautela / desconfiança saudável",
            phonetic="/teɪk wɪð ə ɡreɪn ʌv sɔːlt/",
            example_sentence="Take online rumors with a grain of salt until verified.",
            example_translation="Leve boatos online com cautela até serem verificados.",
        ),
        vocab(
            word="Punchline",
            translation="Parte final / Graça da piada",
            phonetic="/ˈpʌntʃlaɪn/",
            example_sentence="Timing makes or breaks the punchline.",
            example_translation="O ritmo faz ou desfaz a graça da piada.",
        ),
    ],
    exercises=[
        ex_dl(
            eid="en12_4_1",
            prompt_pt="Continue a anedota cômica com uma transição natural:",
            prompt_en="Continue the funny anecdote with a natural transition:",
            speaker_name="Leo",
            speaker_voice_id=5,
            source_text="First I grabbed the wrong script, and then my microphone stayed muted for two minutes!",
            audio_text="First I grabbed the wrong script, and then my microphone stayed muted for two minutes!",
            reply_prefix="You:",
            options=[
                "Wait—how did you even keep a straight face after that?",
                "Long story short, you should put off the salt.",
                "That means the punchline was heavy rain.",
            ],
            correct_answer="Wait—how did you even keep a straight face after that?",
        ),
        ex_fb(
            eid="en12_4_2",
            prompt_pt="Complete a expressão correta para 'não conseguir segurar o riso':",
            prompt_en="Complete the structure for 'couldn't help + -ing':",
            source_text="The host tripped over a cable and I couldn't help ___.",
            options=["laughing", "to laugh", "laugh", "laughed"],
            correct_answer="laughing",
            audio_text="The host tripped over a cable and I couldn't help laughing.",
            explanation_pt="A estrutura 'can't / couldn't help + gerúndio (-ing)' significa 'não conseguir evitar'.",
            explanation_en="'Can't / couldn't help + -ing' means being unable to stop yourself from doing something.",
        ),
        ex_wb(
            eid="en12_4_3",
            prompt_pt="Monte em inglês: \"Para piorar as coisas, começou uma chuva forte.\"",
            prompt_en="Build in English: \"To make matters worse, heavy rain started.\"",
            source_text="Para piorar as coisas, começou uma chuva forte.",
            word_bank=[
                "started",
                "worse",
                "rain",
                "make",
                "heavy",
                "To",
                "matters",
                "do",
                "strong",
            ],
            accepted_answers=[
                "To make matters worse heavy rain started",
                "To make matters worse, heavy rain started.",
            ],
            audio_text="To make matters worse, heavy rain started.",
        ),
        ex_lt(
            eid="en12_4_4",
            prompt_pt="Ouça o conselho e digite a expressão idiomática:",
            prompt_en="Listen to the advice and type the idiomatic expression:",
            audio_text="Long story short, take viral headlines with a grain of salt.",
            accepted_answers=[
                "Long story short, take viral headlines with a grain of salt.",
                "Long story short, take viral headlines with a grain of salt",
            ],
        ),
        ex_sp(
            eid="en12_4_5",
            prompt_pt="Conte a virada da história com entonação expressiva:",
            prompt_en="Tell the story twist with expressive intonation:",
            source_text="To make matters worse, I forgot the punchline right on stage.",
            audio_text="To make matters worse, I forgot the punchline right on stage.",
            phonetic="/tuː meɪk ˈmætərz wɜːrs aɪ fərˈɡɑːt ðə ˈpʌntʃlaɪn raɪt ɑːn steɪdʒ/",
            accepted_answers=[
                "to make matters worse i forgot the punchline right on stage",
                "To make matters worse, I forgot the punchline right on stage.",
            ],
        ),
        ex_mc(
            eid="en12_4_6",
            prompt_pt="O que quer dizer 'Take that review with a grain of salt'?",
            prompt_en="What does 'Take that review with a grain of salt' mean?",
            source_text="One blog called the documentary dull, so take it with a grain of salt.",
            options=[
                "Não acreditar cegamente, mantendo um ceticismo saudável",
                "Ler a resenha enquanto cozinha no restaurante",
                "Concordar imediatamente sem assistir ao filme",
            ],
            correct_answer="Não acreditar cegamente, mantendo um ceticismo saudável",
        ),
    ],
)

_u12_l5 = lesson(
    lid="en_u12_l5",
    title_pt="Desafio Final B2",
    title_en="Final B2 Capstone Challenge",
    icon="tier_legend",
    xp_reward=75,
    kind="review",
    vocab_items=[
        vocab(
            word="Mastery",
            translation="Maestria / Domínio",
            phonetic="/ˈmæstəri/",
            example_sentence="Consistent daily speaking builds true B2 mastery.",
            example_translation="Falar diariamente com consistência constrói verdadeira maestria B2.",
        ),
        vocab(
            word="Articulate",
            translation="Articulado(a) / Expressar com clareza",
            phonetic="/ɑːrˈtɪkjəleɪt/",
            example_sentence="She can articulate complex nuances without hesitating.",
            example_translation="Ela consegue articular nuances complexas sem hesitar.",
        ),
        vocab(
            word="Resonate with",
            translation="Ressoar com / Tocar alguém",
            phonetic="/ˈrezəneɪt wɪð/",
            example_sentence="Honest stories always resonate with listeners.",
            example_translation="Histórias honestas sempre ressoam com os ouvintes.",
        ),
        vocab(
            word="Stand out",
            translation="Destacar-se",
            phonetic="/stænd aʊt/",
            example_sentence="Her calm tone made her argument stand out.",
            example_translation="O tom calmo dela fez o argumento se destacar.",
        ),
        vocab(
            word="Worth every minute",
            translation="Valer cada minuto",
            phonetic="/wɜːrθ ˈevri ˈmɪnɪt/",
            example_sentence="Preparing for the debate was worth every minute.",
            example_translation="Preparar-se para o debate valeu cada minuto.",
        ),
        vocab(
            word="Milestone",
            translation="Marco importante",
            phonetic="/ˈmaɪlstoʊn/",
            example_sentence="Finishing Section 4 is a huge fluency milestone!",
            example_translation="Concluir a Seção 4 é um grande marco de fluência!",
        ),
    ],
    exercises=[
        ex_wb(
            eid="en12_5_1",
            prompt_pt="Monte a inversão B2: \"Não apenas chegamos a um consenso, como também nos destacamos.\"",
            prompt_en="Build the B2 inversion: \"Not only did we reach consensus, we also stood out.\"",
            source_text="Não apenas chegamos a um consenso, como também nos destacamos.",
            word_bank=[
                "out",
                "did",
                "consensus",
                "stood",
                "Not",
                "also",
                "reach",
                "only",
                "we",
                "we",
                "stand",
                "reached",
            ],
            accepted_answers=[
                "Not only did we reach consensus we also stood out",
                "Not only did we reach consensus, we also stood out.",
            ],
            audio_text="Not only did we reach consensus, we also stood out.",
        ),
        ex_fb(
            eid="en12_5_2",
            prompt_pt="Complete a terceira condicional no desafio final:",
            prompt_en="Complete the third conditional in the final challenge:",
            source_text="If they ___ cut corners on the edit, the film wouldn't have resonated so deeply.",
            options=["had", "would", "did", "have"],
            correct_answer="had",
            audio_text="If they had cut corners on the edit, the film wouldn't have resonated so deeply.",
            explanation_pt="Na 3ª condicional, a condição no passado impossível exige 'had + particípio' ('cut').",
            explanation_en="The impossible past condition requires 'had + past participle' ('had cut').",
        ),
        ex_dl(
            eid="en12_5_3",
            prompt_pt="Responda à Maya combinando diplomacia, nuance e expressão idiomática:",
            prompt_en="Reply to Maya combining diplomacy, nuance, and an idiom:",
            speaker_name="Maya",
            speaker_voice_id=1,
            source_text="Everyone loved the premiere—though I still wonder if the Q&A ran too long.",
            audio_text="Everyone loved the premiere—though I still wonder if the Q&A ran too long.",
            reply_prefix="You:",
            options=[
                "To be fair, the audience stayed engaged, so what stood out was how well it resonated—it was worth every minute!",
                "Although despite you, I couldn't help laughing at your milestone.",
                "If it would have been shorter, I put off the hype.",
            ],
            correct_answer="To be fair, the audience stayed engaged, so what stood out was how well it resonated—it was worth every minute!",
        ),
        ex_lt(
            eid="en12_5_4",
            prompt_pt="Ouça a reflexão final B2 e digite-a sem erros:",
            prompt_en="Listen to the final B2 reflection and type it accurately:",
            audio_text="What surprised me most was how clearly she articulated each nuance.",
            accepted_answers=[
                "What surprised me most was how clearly she articulated each nuance.",
                "What surprised me most was how clearly she articulated each nuance",
            ],
        ),
        ex_tt(
            eid="en12_5_5",
            prompt_pt="Traduza para o inglês: \"Se tivéssemos desistido antes, teríamos perdido este marco.\"",
            prompt_en="Translate into English: \"If we had given up earlier, we would have missed this milestone.\"",
            source_text="Se tivéssemos desistido antes, teríamos perdido este marco.",
            accepted_answers=[
                "If we had given up earlier, we would have missed this milestone.",
                "If we had given up earlier, we would have missed this milestone",
                "If we had quit earlier, we would have missed this milestone.",
                "If we had quit earlier, we would have missed this milestone",
                "If we had given up sooner, we would have missed this milestone.",
                "If we had given up sooner, we would have missed this milestone",
            ],
            hint_pt="Use a 3ª condicional: 'If we had...' + 'would have missed'.",
            hint_en="Use the 3rd conditional: 'If we had...' + 'would have missed'.",
        ),
        ex_mp(
            eid="en12_5_6",
            prompt_pt="Associe os conceitos finais de maestria B2:",
            prompt_en="Match the final B2 mastery concepts:",
            pairs=[
                ("Mastery", "Domínio pleno"),
                ("Articulate", "Expressar com clareza"),
                ("Resonate with", "Tocar / Ressoar com"),
                ("Stand out", "Destacar-se"),
                ("Milestone", "Marco importante"),
            ],
        ),
        ex_sp(
            eid="en12_5_7",
            prompt_pt="Conclua a Seção 4 falando esta frase de celebração B2:",
            prompt_en="Finish Section 4 by speaking this B2 celebration aloud:",
            source_text="Reaching this B2 milestone took effort, and it was worth every minute.",
            audio_text="Reaching this B2 milestone took effort, and it was worth every minute.",
            phonetic="/ˈriːtʃɪŋ ðɪs biː tuː ˈmaɪlstoʊn tʊk ˈefərt ænd ɪt wʌz wɜːrθ ˈevri ˈmɪnɪt/",
            accepted_answers=[
                "reaching this b2 milestone took effort and it was worth every minute",
                "Reaching this B2 milestone took effort, and it was worth every minute.",
            ],
        ),
    ],
)

_u12_story = story(
    sid="en_story_12",
    title_pt="A Estreia do Documentário",
    title_en="The Documentary Premiere",
    subtitle_pt="Maya, Leo e Claire lidam com imprevistos nos bastidores antes de o curta conquistar a plateia.",
    subtitle_en="Maya, Leo, and Claire handle backstage surprises before their short film wins over the crowd.",
    icon="ticket",
    duration_min=5,
    xp_reward=60,
    lines=[
        story_nar(
            sid="ens12_1",
            text="Ten minutes before the doors open at the community theater, Maya, Leo, and Claire gather backstage to test the documentary file one last time.",
            translation_pt="Dez minutos antes de as portas se abrirem no teatro comunitário, Maya, Leo e Claire se reúnem nos bastidores para testar o arquivo do documentário pela última vez.",
            translation_en="Ten minutes before the doors open at the community theater, Maya, Leo, and Claire gather backstage to test the documentary file one last time.",
        ),
        story_dlg(
            sid="ens12_2",
            speaker="Claire",
            avatar="avatar_claire",
            text="All of a sudden, the main laptop refused to recognize the projector! To make matters worse, the theater technician stepped out for a moment.",
            translation_pt="De repente, o laptop principal se recusou a reconhecer o projetor! Para piorar as coisas, o técnico do teatro saiu por um instante.",
            translation_en="All of a sudden, the main laptop refused to recognize the projector! To make matters worse, the theater technician stepped out for a moment.",
        ),
        story_dlg(
            sid="ens12_3",
            speaker="Leo",
            avatar="avatar_leo",
            text="Relax—long story short, I backed up the final cut onto a spare drive this morning. If we hadn't brought that backup, we would have been stuck!",
            translation_pt="Calma — resumindo a história, fiz backup da versão final em um disco reserva hoje de manhã. Se não tivéssemos trazido esse backup, teríamos ficado travados!",
            translation_en="Relax—long story short, I backed up the final cut onto a spare drive this morning. If we hadn't brought that backup, we would have been stuck!",
        ),
        story_q(
            sid="ens12_q1",
            question_pt="O que evitou que o trio ficasse sem exibir o documentário?",
            question_en="What prevented the trio from missing their screening?",
            options=[
                "Eles adiaram a estreia para a semana seguinte",
                "Leo tinha feito um backup da versão final em um disco reserva",
                "Claire regravou o filme inteiro pelo celular",
            ],
            correct_index=1,
        ),
        story_dlg(
            sid="ens12_4",
            speaker="Maya",
            avatar="avatar_maya",
            text="In hindsight, that extra check saved the night. Wait—the spare laptop booted right up! Let's take a breath and keep a straight face when we walk onstage.",
            translation_pt="Olhando para trás, aquela checagem extra salvou a noite. Espera — o laptop reserva ligou na hora! Vamos respirar e manter a cara séria quando subirmos ao palco.",
            translation_en="In hindsight, that extra check saved the night. Wait—the spare laptop booted right up! Let's take a breath and keep a straight face when we walk onstage.",
        ),
        story_nar(
            sid="ens12_5",
            text="Forty minutes later, the credits roll to warm applause. Even the notoriously tough local critic leans forward during the Q&A.",
            translation_pt="Quarenta minutos depois, os créditos sobem sob aplausos calorosos. Até a crítica local notoriamente exigente se inclina para frente durante as perguntas.",
            translation_en="Forty minutes later, the credits roll to warm applause. Even the notoriously tough local critic leans forward during the Q&A.",
        ),
        story_dlg(
            sid="ens12_6",
            speaker="Claire",
            avatar="avatar_claire",
            text="Did you hear what she just said? Not only did she call the cinematography gripping, she also praised the thought-provoking interviews!",
            translation_pt="Vocês ouviram o que ela acabou de dizer? Ela não apenas chamou a fotografia de envolvente, como também elogiou as entrevistas instigantes!",
            translation_en="Did you hear what she just said? Not only did she call the cinematography gripping, she also praised the thought-provoking interviews!",
        ),
        story_q(
            sid="ens12_q2",
            question_pt="Como a crítica local reagiu ao documentário?",
            question_en="How did the local critic react to the documentary?",
            options=[
                "Achou o filme superestimado e saiu antes dos créditos",
                "Elogiou a fotografia envolvente e as entrevistas instigantes",
                "Reclamou da falta de reviravoltas na trama",
            ],
            correct_index=1,
        ),
        story_dlg(
            sid="ens12_7",
            speaker="Leo",
            avatar="avatar_leo",
            text="What surprised me most was how genuinely the ending resonated with everyone. For once, the premiere actually lived up to the hype!",
            translation_pt="O que mais me surpreendeu foi o quanto o final ressoou genuinamente com todos. Pelo menos uma vez, a estreia realmente correspondeu às expectativas!",
            translation_en="What surprised me most was how genuinely the ending resonated with everyone. For once, the premiere actually lived up to the hype!",
        ),
        story_dlg(
            sid="ens12_8",
            speaker="Maya",
            avatar="avatar_maya",
            text="And when Leo joked about our backstage panic, I couldn't help laughing! Looking back, every late night was worth every minute.",
            translation_pt="E quando o Leo fez piada sobre o nosso pânico nos bastidores, não consegui segurar o riso! Olhando para trás, cada noite virada valeu cada minuto.",
            translation_en="And when Leo joked about our backstage panic, I couldn't help laughing! Looking back, every late night was worth every minute.",
        ),
        story_q(
            sid="ens12_q3",
            question_pt="O que mais surpreendeu Leo após a exibição?",
            question_en="What surprised Leo most after the screening?",
            options=[
                "O quanto o final emocionou e ressoou com o público",
                "O fato de ninguém ter comparecido à sessão",
                "A falha de som durante a piada da Maya",
            ],
            correct_index=0,
        ),
        story_match(
            sid="ens12_match",
            pairs=[
                ("To make matters worse", "Para piorar as coisas"),
                ("In hindsight", "Olhando para trás"),
                ("Thought-provoking", "Instigante"),
                ("Live up to the hype", "Corresponder às expectativas"),
                ("Worth every minute", "Valer cada minuto"),
            ],
        ),
    ],
)

u12 = unit(
    uid="en_u12",
    number=12,
    section=SECTION_NUM,
    section_title_pt=SECTION_TITLE_PT,
    section_title_en=SECTION_TITLE_EN,
    cefr=CEFR_LEVEL,
    title_pt="Cultura, Mídia & Maestria",
    title_en="Culture, Media & Mastery",
    subtitle_pt="Domine ênfase estilística, críticas culturais, terceira condicional e narrativas envolventes.",
    subtitle_en="Master stylistic emphasis, cultural reviews, the third conditional, and engaging storytelling.",
    theme_color="#0D9488",
    chest_id="en_u12_chest",
    guidebook=_u12_guidebook,
    story=_u12_story,
    lessons=[_u12_l1, _u12_l2, _u12_l3, _u12_l4, _u12_l5],
)

UNITS = [u10, u11, u12]
