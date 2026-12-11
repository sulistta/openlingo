"""Units 4-6 (JLPT N5 completion & JLPT N4) of OpenLingo's Japanese course (ja_from_pt)."""

from __future__ import annotations

from scripts.curriculum.schema_builder import (
    choice,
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

CEFR_RANGE = "JLPT N5 – N4"

SECTION_1 = 1
SECTION_1_TITLE_PT = "Seção 1: Essenciais & Hiragana (N5)"
SECTION_1_TITLE_EN = "Section 1: Essentials & Hiragana (N5)"
CEFR_N5 = "JLPT N5"

SECTION_2 = 2
SECTION_2_TITLE_PT = "Seção 2: Rotina, Verbos & Cultura (N4)"
SECTION_2_TITLE_EN = "Section 2: Routine, Verbs & Culture (N4)"
CEFR_N4 = "JLPT N4"


# ---------------------------------------------------------------------------
# Unit 4: Trem, Estações & Direções / Trains, Stations & Directions (JLPT N5)
# ---------------------------------------------------------------------------

u4_guidebook = guidebook(
    overview_pt=(
        "Mover-se pelas estações japonesas é uma habilidade essencial de sobrevivência no Japão. "
        "Nesta unidade JLPT N5, você domina as partículas de deslocamento に・へ・で, orienta-se "
        "com direita (みぎ), esquerda (ひだり) e proximidade (ちかく), compra passagens do "
        "trem-bala Shinkansen e faz check-in em hotéis com naturalidade."
    ),
    overview_en=(
        "Navigating Japanese train stations is a core real-world skill in Japan. In this JLPT N5 "
        "unit, you master the movement particles に・へ・で, give and follow directions (right, "
        "left, nearby), buy Shinkansen bullet-train tickets, and handle hotel check-in smoothly."
    ),
    tips=[
        tip(
            title_pt="Partículas に (ni), へ (e) e で (de) no deslocamento",
            title_en="Particles に (ni), へ (e), and で (de) for travel",
            body_pt=(
                "Atenção à escrita: a partícula de direção escreve-se com o hiragana へ, mas "
                "pronuncia-se sempre 'e' (えきへいきます = Eki e ikimasu). Enquanto へ destaca a "
                "direção rumo ao destino e に marca o ponto exato de chegada, で indica o meio de "
                "transporte usado: 電車で行きます (Vou de trem) ou 駅で切符を買います (Compro o bilhete na estação)."
            ),
            body_en=(
                "Watch the spelling: the direction particle is written へ but always pronounced 'e' "
                "(Eki e ikimasu). While へ emphasizes direction toward a destination and に marks "
                "arrival or a target point, で indicates the mode of transport (電車で行きます = by train) "
                "or the place where an action takes place."
            ),
        ),
        tip(
            title_pt="Direita (右), Esquerda (左) & Pontos de referência (近く)",
            title_en="Right (右), Left (左) & Landmarks (近く)",
            body_pt=(
                "Para situar algo perto de um lugar, conecte o substantivo com の antes de 近く "
                "(chikaku): 駅の近く (perto da estação). Em instruções de caminho, combine a direção "
                "com に e o verbo virar (曲がります): 右に曲がってください (Vire à direita, por favor) "
                "ou まっすぐ行ってください (Siga em frente, por favor)."
            ),
            body_en=(
                "To say something is near a landmark, link the noun with の before 近く (chikaku): "
                "駅の近く (near the station). For directions, pair direction + に with 曲がります (turn): "
                "右に曲がってください (Please turn right) or まっすぐ行ってください (Please go straight)."
            ),
        ),
        tip(
            title_pt="Shinkansen (新幹線) e Check-in no Hotel (予約)",
            title_en="Shinkansen (新幹線) & Hotel Check-in (予約)",
            body_pt=(
                "Ao comprar uma passagem (切符 / kippu) do Shinkansen, você escolhe entre 自由席 "
                "(jiyūseki — assento livre) e 指定席 (shiteiseki — assento reservado), além de "
                "片道 (só ida) ou 往復 (ida e volta). No hotel, diga 予約をしています (Tenho uma reserva) "
                "e apresente o passaporte (パスポート) para receber a chave do quarto (部屋の鍵)."
            ),
            body_en=(
                "When buying a Shinkansen ticket (切符 / kippu), choose between 自由席 (unreserved seat) "
                "and 指定席 (reserved seat), plus 片道 (one-way) or 往復 (round-trip). At a hotel desk, "
                "say 予約をしています (I have a reservation) and show your passport to get your room key."
            ),
        ),
    ],
    key_phrases=[
        phrase(
            target="電車で東京駅へ行きます。",
            phonetic="Densha de Tōkyō-eki e ikimasu.",
            translation_pt="Eu vou para a Estação de Tóquio de trem.",
            translation_en="I am going to Tokyo Station by train.",
        ),
        phrase(
            target="次の角を右に曲がってください。",
            phonetic="Tsugi no kado o migi ni magatte kudasai.",
            translation_pt="Por favor, vire à direita na próxima esquina.",
            translation_en="Please turn right at the next corner.",
        ),
        phrase(
            target="駅の近くにホテルがあります。",
            phonetic="Eki no chikaku ni hoteru ga arimasu.",
            translation_pt="Há um hotel perto da estação.",
            translation_en="There is a hotel near the station.",
        ),
        phrase(
            target="新幹線の切符を二枚ください。",
            phonetic="Shinkansen no kippu o nimai kudasai.",
            translation_pt="Dois bilhetes de Shinkansen, por favor.",
            translation_en="Two Shinkansen tickets, please.",
        ),
        phrase(
            target="自由席と指定席、どちらがいいですか。",
            phonetic="Jiyūseki to shiteiseki, dochira ga ii desu ka.",
            translation_pt="Assento livre ou assento reservado, qual prefere?",
            translation_en="Unreserved seat or reserved seat, which do you prefer?",
        ),
        phrase(
            target="チェックインをお願いします。予約をしています。",
            phonetic="Chekkuin o onegaishimasu. Yoyaku o shite imasu.",
            translation_pt="Check-in, por favor. Eu tenho uma reserva.",
            translation_en="Check-in, please. I have a reservation.",
        ),
    ],
)

u4_story = story(
    sid="ja_story_4",
    title_pt="Na Estação de Tóquio",
    title_en="At Tokyo Station",
    subtitle_pt="Leo e Maya correm pela estação para comprar bilhetes do Shinkansen rumo a Kyoto.",
    subtitle_en="Leo and Maya navigate Tokyo Station to buy Shinkansen tickets to Kyoto.",
    icon="ticket",
    duration_min=4,
    xp_reward=40,
    lines=[
        story_nar(
            sid="jas4_1",
            text="朝八時です。レオとマヤは電車で東京駅へ来ました。",
            translation_pt="São oito da manhã. Leo e Maya vieram de trem para a Estação de Tóquio. (Asa hachiji desu. Reo to Maya wa densha de Tōkyō-eki e kimashita.)",
            translation_en="It is eight in the morning. Leo and Maya came to Tokyo Station by train. (Asa hachiji desu. Reo to Maya wa densha de Tōkyō-eki e kimashita.)",
            voice_id=0,
        ),
        story_dlg(
            sid="jas4_2",
            speaker="Leo",
            avatar="avatar_leo",
            text="マヤさん、新幹線の乗り場はどこですか。",
            translation_pt="Maya, onde fica a plataforma do Shinkansen? (Maya-san, Shinkansen no noriba wa doko desu ka.)",
            translation_en="Maya, where is the Shinkansen platform? (Maya-san, Shinkansen no noriba wa doko desu ka.)",
        ),
        story_dlg(
            sid="jas4_3",
            speaker="Maya",
            avatar="avatar_maya",
            text="あの案内を見てください。まっすぐ行って、右に曲がります。",
            translation_pt="Olhe aquela placa de orientação. Vamos reto e viramos à direita. (Ano annai o mite kudasai. Massugu itte, migi ni magarimasu.)",
            translation_en="Look at that sign. We go straight and turn right. (Ano annai o mite kudasai. Massugu itte, migi ni magarimasu.)",
        ),
        story_dlg(
            sid="jas4_4",
            speaker="Leo",
            avatar="avatar_leo",
            text="あ、左に切符売り場がありますよ！早く買いましょう。",
            translation_pt="Ah, há uma bilheteria à esquerda! Vamos comprar logo. (A, hidari ni kippu-uriba ga arimasu yo! Hayaku kaimashō.)",
            translation_en="Oh, there is a ticket counter on the left! Let's buy them quickly. (A, hidari ni kippu-uriba ga arimasu yo! Hayaku kaimashō.)",
        ),
        story_q(
            sid="jas4_q1",
            question_pt="Para qual lado Leo e Maya precisam virar depois de seguir reto?",
            question_en="Which direction do Leo and Maya turn after going straight?",
            options=[
                "Para a direita (右)",
                "Para a esquerda (左)",
                "Para trás (後ろ)",
            ],
            correct_index=0,
        ),
        story_dlg(
            sid="jas4_5",
            speaker="Maya",
            avatar="avatar_maya",
            text="すみません、京都までの新幹線の切符を二枚ください。",
            translation_pt="Com licença, dois bilhetes de Shinkansen até Kyoto, por favor. (Sumimasen, Kyōto made no Shinkansen no kippu o nimai kudasai.)",
            translation_en="Excuse me, two Shinkansen tickets to Kyoto, please. (Sumimasen, Kyōto made no Shinkansen no kippu o nimai kudasai.)",
        ),
        story_dlg(
            sid="jas4_6",
            speaker="Leo",
            avatar="avatar_leo",
            text="自由席より指定席のほうが安心ですね。",
            translation_pt="Assento reservado é mais tranquilo do que assento livre, né? (Jiyūseki yori shiteiseki no hō ga anshin desu ne.)",
            translation_en="Reserved seats are more reassuring than unreserved seats, right? (Jiyūseki yori shiteiseki no hō ga anshin desu ne.)",
        ),
        story_dlg(
            sid="jas4_7",
            speaker="Maya",
            avatar="avatar_maya",
            text="そうですね！指定席をお願いします。ホテルの予約もありますから。",
            translation_pt="Verdade! Queremos assentos reservados, por favor. Já temos reserva no hotel também. (Sō desu ne! Shiteiseki o onegaishimasu. Hoteru no yoyaku mo arimasu kara.)",
            translation_en="Right! Reserved seats, please. We also have a hotel reservation. (Sō desu ne! Shiteiseki o onegaishimasu. Hoteru no yoyaku mo arimasu kara.)",
        ),
        story_dlg(
            sid="jas4_8",
            speaker="Leo",
            avatar="avatar_leo",
            text="乗り場の近くに売店があります。お茶を買って行きませんか。",
            translation_pt="Perto da plataforma há uma lojinha. Vamos comprar chá antes de ir? (Noriba no chikaku ni baiten ga arimasu. Ocha o katte ikimasen ka.)",
            translation_en="There is a kiosk near the platform. Shall we buy tea before going? (Noriba no chikaku ni baiten ga arimasu. Ocha o katte ikimasen ka.)",
        ),
        story_dlg(
            sid="jas4_9",
            speaker="Maya",
            avatar="avatar_maya",
            text="いいですね！新幹線で京都の駅の近くにあるホテルへ行きます。",
            translation_pt="Boa ideia! Vamos de Shinkansen para o hotel que fica perto da estação de Kyoto. (Ii desu ne! Shinkansen de Kyōto no eki no chikaku ni aru hoteru e ikimasu.)",
            translation_en="Great idea! We'll take the Shinkansen to the hotel near Kyoto Station. (Ii desu ne! Shinkansen de Kyōto no eki no chikaku ni aru hoteru e ikimasu.)",
        ),
        story_nar(
            sid="jas4_10",
            text="二人は十六番乗り場から時間どおりに新幹線に乗りました。",
            translation_pt="Os dois embarcaram no Shinkansen na plataforma 16 bem no horário. (Futari wa jūrokuban noriba kara jikan-dōri ni Shinkansen ni norimashita.)",
            translation_en="The two boarded the Shinkansen from platform 16 right on time. (Futari wa jūrokuban noriba kara jikan-dōri ni Shinkansen ni norimashita.)",
            voice_id=0,
        ),
        story_q(
            sid="jas4_q2",
            question_pt="Que tipo de assento Leo e Maya escolhem no Shinkansen?",
            question_en="Which type of Shinkansen seat do Leo and Maya choose?",
            options=[
                "Assento livre (自由席)",
                "Assento reservado (指定席)",
                "Passagem de metrô (地下鉄)",
            ],
            correct_index=1,
        ),
        story_match(
            sid="jas4_match",
            pairs=[
                ("新幹線 (Shinkansen)", "Trem-bala"),
                ("切符 (Kippu)", "Bilhete / Passagem"),
                ("乗り場 (Noriba)", "Plataforma"),
                ("指定席 (Shiteiseki)", "Assento reservado"),
                ("近く (Chikaku)", "Perto"),
            ],
        ),
    ],
)

u4_l1 = lesson(
    lid="ja_u4_l1",
    title_pt="Partículas に・へ・で",
    title_en="Particles に・へ・で",
    icon="compass",
    xp_reward=35,
    vocab_items=[
        vocab(
            word="駅",
            translation="Estação",
            phonetic="Eki (えき)",
            example_sentence="すみません、駅はどこですか。",
            example_translation="Com licença, onde fica a estação?",
        ),
        vocab(
            word="電車",
            translation="Trem",
            phonetic="Densha (でんしゃ)",
            example_sentence="毎日、電車で会社へ行きます。",
            example_translation="Todos os dias vou para a empresa de trem.",
        ),
        vocab(
            word="地下鉄",
            translation="Metrô",
            phonetic="Chikatetsu (ちかてつ)",
            example_sentence="地下鉄で渋谷に行きます。",
            example_translation="Vou para Shibuya de metrô.",
        ),
        vocab(
            word="バス",
            translation="Ônibus",
            phonetic="Basu",
            example_sentence="ホテルからバスで駅へ行きます。",
            example_translation="Vou do hotel para a estação de ônibus.",
        ),
        vocab(
            word="行きます",
            translation="Ir (polido)",
            phonetic="Ikimasu (いきます)",
            example_sentence="これから東京駅へ行きます。",
            example_translation="Agora vou para a Estação de Tóquio.",
        ),
        vocab(
            word="来ます",
            translation="Vir (polido)",
            phonetic="Kimasu (きます)",
            example_sentence="友だちは電車でここに来ます。",
            example_translation="Meu amigo vem para cá de trem.",
        ),
    ],
    exercises=[
        ex_mc(
            eid="ja4_1_1",
            prompt_pt="Qual partícula indica o meio de transporte em \"電車___行きます\" (Vou de trem)?",
            prompt_en="Which particle marks the mode of transport in \"電車___行きます\" (I go by train)?",
            source_text="電車 ___ 行きます。",
            options=[
                choice("で", subtext="de (meio / local)"),
                choice("を", subtext="o (objeto direto)"),
                choice("か", subtext="ka (pergunta)"),
                choice("の", subtext="no (posse)"),
            ],
            correct_answer="で",
            explanation_pt="A partícula で marca o meio de transporte usado (電車で = de trem, バスで = de ônibus).",
            explanation_en="The particle で marks the vehicle or means of transport (電車で = by train).",
        ),
        ex_fb(
            eid="ja4_1_2",
            prompt_pt="Complete com a partícula de direção (pronunciada 'e'):",
            prompt_en="Fill in the direction particle (pronounced 'e'):",
            source_text="えき ___ 行きます。",
            audio_text="えきへ行きます。",
            options=[
                choice("へ", subtext="e (direção)"),
                choice("で", subtext="de (meio)"),
                choice("と", subtext="to (e / com)"),
                choice("が", subtext="ga (sujeito)"),
            ],
            correct_answer="へ",
            explanation_pt="Para indicar direção até um destino, usa-se へ (escrito he, mas lido 'e'): えきへいきます.",
            explanation_en="To indicate heading toward a destination, use へ (pronounced 'e'): eki e ikimasu.",
        ),
        ex_wb(
            eid="ja4_1_3",
            prompt_pt='Monte em japonês: "Eu vou para a estação de metrô"',
            prompt_en='Build in Japanese: "I go to the station by subway"',
            source_text="Eu vou para a estação de metrô",
            audio_text="地下鉄で駅へ行きます。",
            word_bank=["地下鉄", "で", "駅", "へ", "行きます", "バス", "来ます", "を"],
            accepted_answers=["地下鉄で駅へ行きます", "地下鉄 で 駅 へ 行きます", "ちかてつでえきへいきます"],
            hint_pt="Estrutura: [meio de transporte] で [destino] へ 行きます.",
            hint_en="Order: [transport] で [destination] へ 行きます.",
        ),
        ex_ls(
            eid="ja4_1_4",
            prompt_pt="Ouça e escolha a tradução correta:",
            prompt_en="Listen and select the correct meaning:",
            audio_text="バスで駅に来ます。",
            options=[
                "Vem para a estação de ônibus.",
                "Vai para o hotel de táxi.",
                "Mora perto da estação de metrô.",
            ],
            correct_answer="Vem para a estação de ônibus.",
            explanation_pt="バスで (de ônibus) + 駅に (à estação) + 来ます (vem).",
            explanation_en="バスで (by bus) + 駅に (to the station) + 来ます (comes).",
        ),
        ex_mp(
            eid="ja4_1_5",
            prompt_pt="Combine as palavras de transporte com o significado:",
            prompt_en="Match the transport words with their meaning:",
            pairs=[
                ("駅 (eki)", "Estação"),
                ("電車 (densha)", "Trem"),
                ("地下鉄 (chikatetsu)", "Metrô"),
                ("バス (basu)", "Ônibus"),
                ("行きます (ikimasu)", "Ir"),
            ],
        ),
        ex_sp(
            eid="ja4_1_6",
            prompt_pt="Pratique em voz alta: \"Vou para a estação\"",
            prompt_en="Practice speaking: \"I am going to the station\"",
            source_text="駅へ行きます",
            audio_text="えきへいきます",
            phonetic="Eki e ikimasu",
            accepted_answers=["駅へ行きます", "えきへいきます", "駅に行きます", "eki e ikimasu"],
        ),
        ex_tt(
            eid="ja4_1_7",
            prompt_pt='Escreva em japonês (hiragana, kanji ou romaji): "Vou de trem"',
            prompt_en='Write in Japanese (hiragana, kanji, or romaji): "I go by train"',
            source_text="Vou de trem",
            accepted_answers=[
                "電車で行きます",
                "でんしゃでいきます",
                "densha de ikimasu",
            ],
            hint_pt="Use densha (でんしゃ / 電車) + de (で) + ikimasu (いきます / 行きます).",
            hint_en="Use densha (でんしゃ / 電車) + de (で) + ikimasu (いきます / 行きます).",
        ),
    ],
)

u4_l2 = lesson(
    lid="ja_u4_l2",
    title_pt="Direita, Esquerda & Perto",
    title_en="Right, Left & Nearby",
    icon="compass",
    xp_reward=35,
    vocab_items=[
        vocab(
            word="右",
            translation="Direita",
            phonetic="Migi (みぎ)",
            example_sentence="あそこを右に曲がってください。",
            example_translation="Vire à direita ali, por favor.",
        ),
        vocab(
            word="左",
            translation="Esquerda",
            phonetic="Hidari (ひだり)",
            example_sentence="出口の左にトイレがあります。",
            example_translation="Há um banheiro à esquerda da saída.",
        ),
        vocab(
            word="近く",
            translation="Perto / Proximidades",
            phonetic="Chikaku (ちかく)",
            example_sentence="駅の近くにカフェがあります。",
            example_translation="Há um café perto da estação.",
        ),
        vocab(
            word="まっすぐ",
            translation="Em frente / Reto",
            phonetic="Massugu",
            example_sentence="この道をまっすぐ行ってください。",
            example_translation="Siga reto por esta rua, por favor.",
        ),
        vocab(
            word="出口",
            translation="Saída",
            phonetic="Deguchi (でぐち)",
            example_sentence="北の出口はどこですか。",
            example_translation="Onde fica a saída norte?",
        ),
        vocab(
            word="曲がります",
            translation="Virar (polido)",
            phonetic="Magarimasu (まがります)",
            example_sentence="次の角を左に曲がります。",
            example_translation="Viro à esquerda na próxima esquina.",
        ),
    ],
    exercises=[
        ex_mc(
            eid="ja4_2_1",
            prompt_pt="Qual palavra significa \"direita\" em japonês?",
            prompt_en="Which word means \"right\" in Japanese?",
            source_text="Direita",
            options=[
                choice("みぎ (右)", "compass", "migi"),
                choice("ひだり (左)", "compass", "hidari"),
                choice("ちかく (近く)", "hotel", "chikaku"),
                choice("でぐち (出口)", "ticket", "deguchi"),
            ],
            correct_answer="みぎ (右)",
            explanation_pt="右 (みぎ / migi) significa direita; 左 (ひだり / hidari) significa esquerda.",
            explanation_en="右 (みぎ / migi) means right; 左 (ひだり / hidari) means left.",
        ),
        ex_fb(
            eid="ja4_2_2",
            prompt_pt="Complete a frase indicando que o café fica perto da estação:",
            prompt_en="Complete the sentence saying the café is near the station:",
            source_text="駅の ___ にカフェがあります。",
            audio_text="駅の近くにカフェがあります。",
            options=[
                choice("近く", subtext="chikaku (perto)"),
                choice("出口", subtext="deguchi (saída)"),
                choice("電車", subtext="densha (trem)"),
                choice("切符", subtext="kippu (bilhete)"),
            ],
            correct_answer="近く",
            explanation_pt="Substantivo + の + 近く indica 'perto de': 駅の近く (perto da estação).",
            explanation_en="Noun + の + 近く means 'near': 駅の近く (near the station).",
        ),
        ex_wb(
            eid="ja4_2_3",
            prompt_pt='Monte em japonês: "Por favor, siga reto e vire à esquerda"',
            prompt_en='Build in Japanese: "Please go straight and turn left"',
            source_text="Por favor, siga reto e vire à esquerda",
            audio_text="まっすぐ行って左に曲がってください。",
            word_bank=["まっすぐ", "行って", "左", "に", "曲がって", "ください", "右", "近く", "駅"],
            accepted_answers=[
                "まっすぐ行って左に曲がってください",
                "まっすぐ 行って 左 に 曲がって ください",
                "まっすぐいってひだりにまがってください",
            ],
            hint_pt="Comece com まっすぐ行って (vá reto) e termine com 左に曲がってください.",
            hint_en="Start with まっすぐ行って (go straight) and end with 左に曲がってください.",
        ),
        ex_ls(
            eid="ja4_2_4",
            prompt_pt="Ouça a orientação na estação e escolha a resposta certa:",
            prompt_en="Listen to the station directions and pick the matching meaning:",
            audio_text="出口を出て、すぐ右に曲がってください。",
            options=[
                "Saia pela saída e vire logo à direita.",
                "Entre no trem e sente-se à esquerda.",
                "Compre o bilhete perto da saída sul.",
            ],
            correct_answer="Saia pela saída e vire logo à direita.",
            explanation_pt="出口 (saída) + すぐ右に曲がってください (vire logo à direita).",
            explanation_en="出口 (exit) + すぐ右に曲がってください (turn right right away).",
        ),
        ex_mp(
            eid="ja4_2_5",
            prompt_pt="Associe cada direção ao português:",
            prompt_en="Match each direction term to Portuguese:",
            pairs=[
                ("右 (migi)", "Direita"),
                ("左 (hidari)", "Esquerda"),
                ("近く (chikaku)", "Perto"),
                ("まっすぐ (massugu)", "Em frente / Reto"),
                ("出口 (deguchi)", "Saída"),
            ],
        ),
        ex_dl(
            eid="ja4_2_6",
            prompt_pt="Você pede informação na rua. Responda ao morador:",
            prompt_en="You ask for directions on the street. Reply politely:",
            speaker_name="Leo",
            speaker_voice_id=5,
            source_text="すみません、駅の近くですか。",
            audio_text="すみません、駅の近くですか。",
            reply_prefix="Você:",
            options=[
                choice("はい、まっすぐ行って右にあります。", subtext="Hai, massugu itte migi ni arimasu."),
                choice("いいえ、新幹線は昨日の朝でした。", subtext="Iie, Shinkansen wa kinō no asa deshita."),
                choice("はい、お茶とすしをください。", subtext="Hai, ocha to sushi o kudasai."),
            ],
            correct_answer="はい、まっすぐ行って右にあります。",
            explanation_pt="Responder com まっすぐ行って右にあります (Siga reto e fica à direita) orienta o caminho claramente.",
            explanation_en="Replying まっすぐ行って右にあります (Go straight and it is on the right) gives clear directions.",
        ),
        ex_sp(
            eid="ja4_2_7",
            prompt_pt="Fale em japonês: \"Fica perto da estação\"",
            prompt_en="Speak in Japanese: \"It is near the station\"",
            source_text="駅の近くです",
            audio_text="えきのちかくです",
            phonetic="Eki no chikaku desu",
            accepted_answers=["駅の近くです", "えきのちかくです", "eki no chikaku desu"],
        ),
    ],
)

u4_l3 = lesson(
    lid="ja_u4_l3",
    title_pt="Comprando Bilhete do Shinkansen",
    title_en="Buying a Shinkansen Ticket",
    icon="ticket",
    xp_reward=35,
    vocab_items=[
        vocab(
            word="新幹線",
            translation="Trem-bala (Shinkansen)",
            phonetic="Shinkansen (しんかんせん)",
            example_sentence="新幹線で京都へ行きます。",
            example_translation="Vou para Kyoto de Shinkansen.",
        ),
        vocab(
            word="切符",
            translation="Bilhete / Passagem",
            phonetic="Kippu (きっぷ)",
            example_sentence="東京までの切符を買います。",
            example_translation="Compro uma passagem até Tóquio.",
        ),
        vocab(
            word="自由席",
            translation="Assento livre (não reservado)",
            phonetic="Jiyūseki (じゆうせき)",
            example_sentence="自由席の切符を一枚ください。",
            example_translation="Um bilhete de assento livre, por favor.",
        ),
        vocab(
            word="指定席",
            translation="Assento reservado",
            phonetic="Shiteiseki (していせき)",
            example_sentence="窓側の指定席をお願いします。",
            example_translation="Um assento reservado na janela, por favor.",
        ),
        vocab(
            word="乗り場",
            translation="Plataforma de embarque",
            phonetic="Noriba (のりば)",
            example_sentence="新幹線の乗り場は何番ですか。",
            example_translation="Qual é o número da plataforma do Shinkansen?",
        ),
        vocab(
            word="買います",
            translation="Comprar (polido)",
            phonetic="Kaimasu (かいます)",
            example_sentence="駅で切符を買います。",
            example_translation="Compro o bilhete na estação.",
        ),
    ],
    exercises=[
        ex_mc(
            eid="ja4_3_1",
            prompt_pt="O que significa 切符 (きっぷ / kippu)?",
            prompt_en="What does 切符 (きっぷ / kippu) mean?",
            source_text="切符 (きっぷ)",
            audio_text="きっぷ",
            options=[
                "Bilhete / Passagem",
                "Plataforma de embarque",
                "Assento reservado",
                "Chave do quarto",
            ],
            correct_answer="Bilhete / Passagem",
            explanation_pt="切符 (きっぷ / kippu) significa bilhete ou passagem de trem.",
            explanation_en="切符 (きっぷ / kippu) means train ticket.",
        ),
        ex_fb(
            eid="ja4_3_2",
            prompt_pt="Complete o pedido no guichê do Shinkansen:",
            prompt_en="Complete the ticket counter request:",
            source_text="京都までの ___ の切符をください。",
            audio_text="京都までの新幹線の切符をください。",
            options=[
                choice("新幹線", subtext="Shinkansen"),
                choice("朝ごはん", subtext="asagohan"),
                choice("部屋", subtext="heya"),
                choice("左", subtext="hidari"),
            ],
            correct_answer="新幹線",
            explanation_pt="京都までの新幹線の切符をください significa 'Um bilhete de Shinkansen até Kyoto, por favor'.",
            explanation_en="京都までの新幹線の切符をください means 'A Shinkansen ticket to Kyoto, please'.",
        ),
        ex_wb(
            eid="ja4_3_3",
            prompt_pt='Monte em japonês: "Eu compro o bilhete na estação"',
            prompt_en='Build in Japanese: "I buy the ticket at the station"',
            source_text="Eu compro o bilhete na estação",
            audio_text="駅で切符を買います。",
            word_bank=["駅", "で", "切符", "を", "買います", "へ", "乗り場", "行きます"],
            accepted_answers=[
                "駅で切符を買います",
                "駅 で 切符 を 買います",
                "えきできっぷをかいます",
            ],
            hint_pt="Local da ação usa で (駅で), objeto usa を (切符を).",
            hint_en="Place of action uses で (駅で), direct object uses を (切符を).",
        ),
        ex_ls(
            eid="ja4_3_4",
            prompt_pt="Ouça o anúncio da estação e marque o que foi dito:",
            prompt_en="Listen to the station announcement and choose the right meaning:",
            audio_text="新幹線の乗り場は五番です。",
            options=[
                "A plataforma do Shinkansen é a número cinco.",
                "O trem para Kyoto está atrasado dez minutos.",
                "Todos os assentos reservados estão esgotados.",
            ],
            correct_answer="A plataforma do Shinkansen é a número cinco.",
            explanation_pt="乗り場 (のりば) é plataforma e 五番 (ごばん) é número cinco.",
            explanation_en="乗り場 (noriba) means platform and 五番 (goban) means number five.",
        ),
        ex_mp(
            eid="ja4_3_5",
            prompt_pt="Combine os termos ferroviários:",
            prompt_en="Match the rail travel terms:",
            pairs=[
                ("新幹線 (Shinkansen)", "Trem-bala"),
                ("切符 (kippu)", "Passagem / Bilhete"),
                ("自由席 (jiyūseki)", "Assento livre"),
                ("指定席 (shiteiseki)", "Assento reservado"),
                ("乗り場 (noriba)", "Plataforma"),
            ],
        ),
        ex_sp(
            eid="ja4_3_6",
            prompt_pt="Peça uma passagem do Shinkansen em voz alta:",
            prompt_en="Ask for a Shinkansen ticket aloud:",
            source_text="新幹線の切符をください",
            audio_text="しんかんせんのきっぷをください",
            phonetic="Shinkansen no kippu o kudasai",
            accepted_answers=[
                "新幹線の切符をください",
                "しんかんせんのきっぷをください",
                "shinkansen no kippu o kudasai",
            ],
        ),
        ex_lt(
            eid="ja4_3_7",
            prompt_pt="Ouça e digite em japonês ou romaji:",
            prompt_en="Listen and type in Japanese or romaji:",
            audio_text="自由席を一枚ください",
            accepted_answers=[
                "自由席を一枚ください",
                "じゆうせきをいちまいください",
                "jiyūseki o ichimai kudasai",
                "jiyuseki o ichimai kudasai",
            ],
            hint_pt="Assento livre (jiyūseki / じゆうせき) + o ichimai kudasai.",
            hint_en="Unreserved seat (jiyūseki / じゆうせき) + o ichimai kudasai.",
        ),
    ],
)

u4_l4 = lesson(
    lid="ja_u4_l4",
    title_pt="Hotel & Check-in",
    title_en="Hotel & Check-in",
    icon="hotel",
    xp_reward=35,
    vocab_items=[
        vocab(
            word="ホテル",
            translation="Hotel",
            phonetic="Hoteru",
            example_sentence="ホテルは駅の近くにあります。",
            example_translation="O hotel fica perto da estação.",
        ),
        vocab(
            word="予約",
            translation="Reserva",
            phonetic="Yoyaku (よやく)",
            example_sentence="三泊の予約をしています。",
            example_translation="Tenho uma reserva de três noites.",
        ),
        vocab(
            word="部屋",
            translation="Quarto",
            phonetic="Heya (へや)",
            example_sentence="静かな部屋をお願いします。",
            example_translation="Um quarto silencioso, por favor.",
        ),
        vocab(
            word="鍵",
            translation="Chave",
            phonetic="Kagi (かぎ)",
            example_sentence="こちらが部屋の鍵です。",
            example_translation="Aqui está a chave do quarto.",
        ),
        vocab(
            word="パスポート",
            translation="Passaporte",
            phonetic="Pasupōto",
            example_sentence="パスポートを見せてください。",
            example_translation="Mostre seu passaporte, por favor.",
        ),
        vocab(
            word="朝ごはん",
            translation="Café da manhã",
            phonetic="Asagohan (あさごはん)",
            example_sentence="朝ごはんは七時からです。",
            example_translation="O café da manhã é a partir das sete.",
        ),
    ],
    exercises=[
        ex_dl(
            eid="ja4_4_1",
            prompt_pt="Responda à recepcionista do hotel no check-in:",
            prompt_en="Reply to the hotel receptionist at check-in:",
            speaker_name="Maya",
            speaker_voice_id=1,
            source_text="いらっしゃいませ。ご予約のお名前をお願いします。",
            audio_text="いらっしゃいませ。ご予約のお名前をお願いします。",
            reply_prefix="Você:",
            options=[
                choice("佐藤と申します。予約をしています。", subtext="Satō to mōshimasu. Yoyaku o shite imasu."),
                choice("右に曲がって、新幹線に乗ります。", subtext="Migi ni magatte, Shinkansen ni norimasu."),
                choice("切符を二枚買いました。", subtext="Kippu o nimai kaimashita."),
            ],
            correct_answer="佐藤と申します。予約をしています。",
            explanation_pt="Ao fazer check-in, informe seu nome (〜と申します) e confirme a reserva (予約をしています).",
            explanation_en="At check-in, state your name (〜to mōshimasu) and confirm your reservation (予約をしています).",
        ),
        ex_mc(
            eid="ja4_4_2",
            prompt_pt="Qual palavra significa \"quarto\" em japonês?",
            prompt_en="Which word means \"room\" in Japanese?",
            source_text="Quarto",
            options=[
                choice("へや (部屋)", "hotel", "heya"),
                choice("よやく (予約)", "book", "yoyaku"),
                choice("かぎ (鍵)", "id_card", "kagi"),
                choice("きっぷ (切符)", "ticket", "kippu"),
            ],
            correct_answer="へや (部屋)",
            explanation_pt="部屋 (へや / heya) significa quarto; 鍵 (かぎ / kagi) significa chave.",
            explanation_en="部屋 (へや / heya) means room; 鍵 (かぎ / kagi) means key.",
        ),
        ex_fb(
            eid="ja4_4_3",
            prompt_pt="Complete o pedido da recepcionista:",
            prompt_en="Complete the receptionist's request:",
            source_text="すみません、___ を見せてください。",
            audio_text="すみません、パスポートを見せてください。",
            options=[
                choice("パスポート", subtext="pasupōto (passaporte)"),
                choice("地下鉄", subtext="chikatetsu (metrô)"),
                choice("自由席", subtext="jiyūseki (assento livre)"),
                choice("まっすぐ", subtext="massugu (reto)"),
            ],
            correct_answer="パスポート",
            explanation_pt="Em hotéis japoneses, turistas estrangeiros apresentam o パスポート (passaporte) no check-in.",
            explanation_en="In Japanese hotels, foreign guests show their パスポート (passport) at check-in.",
        ),
        ex_wb(
            eid="ja4_4_4",
            prompt_pt='Monte em japonês: "Aqui está a chave do quarto"',
            prompt_en='Build in Japanese: "Here is the room key"',
            source_text="Aqui está a chave do quarto",
            audio_text="こちらが部屋の鍵です。",
            word_bank=["こちら", "が", "部屋", "の", "鍵", "です", "ホテル", "予約", "を"],
            accepted_answers=[
                "こちらが部屋の鍵です",
                "こちら が 部屋 の 鍵 です",
                "こちらがへやのかぎです",
            ],
            hint_pt="部屋の鍵 significa 'a chave do quarto'.",
            hint_en="部屋の鍵 means 'the room key'.",
        ),
        ex_ls(
            eid="ja4_4_5",
            prompt_pt="Ouça a recepcionista e marque a informação sobre o café da manhã:",
            prompt_en="Listen to the receptionist and pick the breakfast detail:",
            audio_text="朝ごはんは二階のレストランで七時からです。",
            options=[
                "O café da manhã é no restaurante do 2º andar a partir das 7h.",
                "O café da manhã não está incluído na reserva.",
                "O quarto fica no quinto andar à esquerda.",
            ],
            correct_answer="O café da manhã é no restaurante do 2º andar a partir das 7h.",
            explanation_pt="二階のレストラン (restaurante do 2º andar) + 七時からです (a partir das 7h).",
            explanation_en="二階のレストラン (2nd-floor restaurant) + 七時からです (from 7 o'clock).",
        ),
        ex_mp(
            eid="ja4_4_6",
            prompt_pt="Combine o vocabulário de hotel:",
            prompt_en="Match the hotel vocabulary:",
            pairs=[
                ("ホテル (hoteru)", "Hotel"),
                ("予約 (yoyaku)", "Reserva"),
                ("部屋 (heya)", "Quarto"),
                ("鍵 (kagi)", "Chave"),
                ("朝ごはん (asagohan)", "Café da manhã"),
            ],
        ),
        ex_sp(
            eid="ja4_4_7",
            prompt_pt="Fale no balcão do hotel:",
            prompt_en="Speak at the hotel desk:",
            source_text="予約をしています",
            audio_text="よやくをしています",
            phonetic="Yoyaku o shite imasu",
            accepted_answers=["予約をしています", "よやくをしています", "yoyaku o shite imasu"],
        ),
    ],
)

u4_l5 = lesson(
    lid="ja_u4_l5",
    title_pt="Revisão Seção N5",
    title_en="N5 Section Review",
    kind="review",
    icon="trophy",
    xp_reward=45,
    vocab_items=[
        vocab(
            word="どこ",
            translation="Onde",
            phonetic="Doko",
            example_sentence="トイレはどこですか。",
            example_translation="Onde fica o banheiro?",
        ),
        vocab(
            word="遠い",
            translation="Longe",
            phonetic="Tōi (とおい)",
            example_sentence="ここからホテルは遠いですか。",
            example_translation="O hotel fica longe daqui?",
        ),
        vocab(
            word="片道",
            translation="Só ida",
            phonetic="Katamichi (かたみち)",
            example_sentence="京都まで片道の切符をお願いします。",
            example_translation="Uma passagem só de ida para Kyoto, por favor.",
        ),
        vocab(
            word="降ります",
            translation="Descer (de transporte)",
            phonetic="Orimasu (おります)",
            example_sentence="次の駅で降ります。",
            example_translation="Vou descer na próxima estação.",
        ),
        vocab(
            word="案内",
            translation="Informação / Orientação",
            phonetic="Annai (あんない)",
            example_sentence="駅の案内所はどこですか。",
            example_translation="Onde fica o balcão de informações da estação?",
        ),
        vocab(
            word="チェックイン",
            translation="Check-in",
            phonetic="Chekkuin",
            example_sentence="三時からチェックインできます。",
            example_translation="É possível fazer check-in a partir das três horas.",
        ),
    ],
    exercises=[
        ex_mc(
            eid="ja4_5_1",
            prompt_pt="Como dizer \"Desço na próxima estação\" em japonês?",
            prompt_en="How do you say \"I get off at the next station\" in Japanese?",
            source_text="Desço na próxima estação.",
            options=[
                choice("次の駅で降ります。", "compass", "Tsugi no eki de orimasu."),
                choice("次の駅を買います。", "ticket", "Tsugi no eki o kaimasu."),
                choice("次の駅へ予約します。", "hotel", "Tsugi no eki e yoyaku shimasu."),
                choice("次の駅が鍵です。", "id_card", "Tsugi no eki ga kagi desu."),
            ],
            correct_answer="次の駅で降ります。",
            explanation_pt="O verbo 降ります (descer) usa で para o local de desembarque: 駅で降ります.",
            explanation_en="降ります (get off) takes で for the station where you exit: 駅で降ります.",
        ),
        ex_fb(
            eid="ja4_5_2",
            prompt_pt="Complete o diálogo sobre distância:",
            prompt_en="Complete the question about distance:",
            source_text="すみません、新幹線の乗り場は ___ ですか。",
            audio_text="すみません、新幹線の乗り場はどこですか。",
            options=[
                choice("どこ", subtext="doko (onde)"),
                choice("いつ", subtext="itsu (quando)"),
                choice("だれ", subtext="dare (quem)"),
                choice("いくら", subtext="ikura (quanto custa)"),
            ],
            correct_answer="どこ",
            explanation_pt="どこ (doko) pergunta 'onde?': 乗り場はどこですか (Onde fica a plataforma?).",
            explanation_en="どこ (doko) asks 'where?': 乗り場はどこですか (Where is the platform?).",
        ),
        ex_wb(
            eid="ja4_5_3",
            prompt_pt='Monte em japonês: "Vou de trem para o hotel"',
            prompt_en='Build in Japanese: "I go to the hotel by train"',
            source_text="Vou de trem para o hotel",
            audio_text="電車でホテルへ行きます。",
            word_bank=["電車", "で", "ホテル", "へ", "行きます", "バス", "降ります", "を"],
            accepted_answers=[
                "電車でホテルへ行きます",
                "電車 で ホテル へ 行きます",
                "でんしゃでほてるへいきます",
            ],
            hint_pt="Meio de transporte + で, destino + へ.",
            hint_en="Transport + で, destination + へ.",
        ),
        ex_ls(
            eid="ja4_5_4",
            prompt_pt="Ouça e identifique o pedido no guichê:",
            prompt_en="Listen and identify the ticket request:",
            audio_text="京都まで片道の指定席を一枚お願いします。",
            options=[
                "Um assento reservado só de ida até Kyoto.",
                "Dois assentos livres de ida e volta até Osaka.",
                "Um quarto silencioso com café da manhã.",
            ],
            correct_answer="Um assento reservado só de ida até Kyoto.",
            explanation_pt="片道 (かたみち / katamichi) = só ida; 指定席 (していせき) = assento reservado.",
            explanation_en="片道 (katamichi) = one-way; 指定席 (shiteiseki) = reserved seat.",
        ),
        ex_mp(
            eid="ja4_5_5",
            prompt_pt="Revisão N5 — associe os termos da Unidade 4:",
            prompt_en="N5 Review — match the Unit 4 terms:",
            pairs=[
                ("どこ (doko)", "Onde"),
                ("遠い (tōi)", "Longe"),
                ("片道 (katamichi)", "Só ida"),
                ("降ります (orimasu)", "Descer do trem"),
                ("案内 (annai)", "Informação / Guia"),
            ],
        ),
        ex_dl(
            eid="ja4_5_6",
            prompt_pt="O atendente pergunta se o hotel fica longe. Responda naturalmente:",
            prompt_en="The attendant asks if the hotel is far. Reply naturally:",
            speaker_name="Tom",
            speaker_voice_id=7,
            source_text="ここからホテルは遠いですか。",
            audio_text="ここからホテルは遠いですか。",
            reply_prefix="Você:",
            options=[
                choice("いいえ、駅の近くです。右に曲がります。", subtext="Iie, eki no chikaku desu. Migi ni magarimasu."),
                choice("はい、パスポートを食べます。", subtext="Hai, pasupōto o tabemasu."),
                choice("いいえ、自由席の鍵をください。", subtext="Iie, jiyūseki no kagi o kudasai."),
            ],
            correct_answer="いいえ、駅の近くです。右に曲がります。",
            explanation_pt="'いいえ、駅の近くです' responde que não é longe, pois fica perto da estação.",
            explanation_en="'いいえ、駅の近くです' explains it isn't far because it's near the station.",
        ),
        ex_sp(
            eid="ja4_5_7",
            prompt_pt="Pratique a frase de revisão em voz alta:",
            prompt_en="Practice the review sentence aloud:",
            source_text="まっすぐ行って、左に曲がってください",
            audio_text="まっすぐいって、ひだりにまがってください",
            phonetic="Massugu itte, hidari ni magatte kudasai",
            accepted_answers=[
                "まっすぐ行って左に曲がってください",
                "まっすぐ行って、左に曲がってください",
                "まっすぐいってひだりにまがってください",
                "massugu itte hidari ni magatte kudasai",
            ],
        ),
        ex_lt(
            eid="ja4_5_8",
            prompt_pt="Ouça e digite a frase completa:",
            prompt_en="Listen and type the full sentence:",
            audio_text="駅で切符を買います",
            accepted_answers=[
                "駅で切符を買います",
                "えきできっぷをかいます",
                "eki de kippu o kaimasu",
            ],
            hint_pt="駅 (eki) + で + 切符 (kippu) + を + 買います (kaimasu).",
            hint_en="駅 (eki) + で + 切符 (kippu) + を + 買います (kaimasu).",
        ),
    ],
)

u4 = unit(
    uid="ja_u4",
    number=4,
    section=SECTION_1,
    section_title_pt=SECTION_1_TITLE_PT,
    section_title_en=SECTION_1_TITLE_EN,
    cefr=CEFR_N5,
    title_pt="Trem, Estações & Direções",
    title_en="Trains, Stations & Directions",
    subtitle_pt=(
        "Partículas に・へ・で, direita e esquerda, bilhetes do Shinkansen e check-in em hotéis."
    ),
    subtitle_en=(
        "Particles に・へ・で, right and left, Shinkansen tickets, and hotel check-in."
    ),
    theme_color="#2563EB",
    chest_id="ja_u4_chest",
    guidebook=u4_guidebook,
    story=u4_story,
    lessons=[u4_l1, u4_l2, u4_l3, u4_l4, u4_l5],
)


# ---------------------------------------------------------------------------
# Unit 5: Rotina Diária & Verbos ます・て / Daily Routine & Masu/Te Verbs (JLPT N4)
# ---------------------------------------------------------------------------

u5_guidebook = guidebook(
    overview_pt=(
        "Bem-vindo à Seção 2 (JLPT N4)! Agora você passa a descrever sua rotina diária com "
        "verbos polidos em -ます, convidar amigos usando 〜ませんか, fazer pedidos gentis com "
        "a forma 〜てください e expressar preferências e habilidades usando adjetivos -な como "
        "好きです (gostar) e 上手です (ser habilidoso)."
    ),
    overview_en=(
        "Welcome to Section 2 (JLPT N4)! You now move into expressing your daily routine with "
        "-ます verbs, making polite invitations with 〜ませんか, giving gentle requests via the "
        "〜てください form, and talking about likes and talents with -な adjectives like 好き and 上手."
    ),
    tips=[
        tip(
            title_pt="Verbos de rotina em -ます, partícula を e convites 〜ませんか",
            title_en="Daily -ます verbs, particle を, and 〜ませんか invitations",
            body_pt=(
                "Verbos de rotina terminam em -ます no estilo educado: 起きます (acordo), 寝ます (durmo), "
                "食べます (como), 飲みます (bebo). O objeto direto vem antes do verbo marcado por を "
                "(lido 'o'): 朝ごはんを食べます. Para convidar com delicadeza, use -ませんか: "
                "いっしょに昼ごはんを食べませんか (Vamos almoçar juntos?)."
            ),
            body_en=(
                "Polite routine verbs end in -ます: 起きます (wake up), 寝ます (sleep), 食べます (eat), "
                "飲みます (drink). Mark the direct object with を (pronounced 'o'): 朝ごはんを食べます. "
                "To make polite invitations, replace -ます with -ませんか: いっしょに食べませんか (Shall we eat together?)."
            ),
        ),
        tip(
            title_pt="A forma 〜て + ください para pedidos educados",
            title_en="Using 〜て + ください for polite requests",
            body_pt=(
                "Combinar a forma -て do verbo com ください produz pedidos naturais e educados: "
                "ちょっと待ってください (Espere um pouco, por favor), 書いてください (Escreva, por favor), "
                "読んでください (Leia, por favor), 見せてください (Mostre, por favor). Observe como "
                "verbos terminados em -つ (待つ) dobram a consoante virando 待って, e -く (書く) vira 書いて."
            ),
            body_en=(
                "Attaching ください to a verb's -て form creates polite requests: ちょっと待ってください "
                "(Please wait a moment), 書いてください (Please write), 読んでください (Please read), "
                "見せてください (Please show me). Notice 待つ → 待って, 書く → 書いて, and 読む → 読んで."
            ),
        ),
        tip(
            title_pt="Gostos e habilidades com が + Adjetivos -な (好き / 上手)",
            title_en="Likes and skills with が + な-adjectives (好き / 上手)",
            body_pt=(
                "Em japonês, 好き (gostar) e 上手 (ser bom em) funcionam como adjetivos -な, não "
                "como verbos! Por isso o alvo recebe a partícula が (e nunca を): 音楽が好きです "
                "(Gosto de música), 日本語が上手ですね (Você fala japonês muito bem!). Quando modificam "
                "um substantivo diretamente, mantêm な: 静かな部屋 (um quarto calmo)."
            ),
            body_en=(
                "In Japanese, 好き (liked) and 上手 (skilled) are な-adjectives, not verbs! That is "
                "why the target takes が rather than を: 音楽が好きです (I like music), 料理が上手です "
                "(You are good at cooking). Before a noun, な-adjectives keep な: 静かな部屋 (a quiet room)."
            ),
        ),
    ],
    key_phrases=[
        phrase(
            target="毎朝七時に起きます。",
            phonetic="Maiasa shichiji ni okimasu.",
            translation_pt="Eu acordo às sete todas as manhãs.",
            translation_en="I wake up at seven every morning.",
        ),
        phrase(
            target="いっしょに昼ごはんを食べませんか。",
            phonetic="Issho ni hirugohan o tabemasen ka.",
            translation_pt="Vamos almoçar juntos?",
            translation_en="Would you like to have lunch together?",
        ),
        phrase(
            target="すみません、ちょっと待ってください。",
            phonetic="Sumimasen, chotto matte kudasai.",
            translation_pt="Com licença, espere um momento, por favor.",
            translation_en="Excuse me, please wait a moment.",
        ),
        phrase(
            target="もう少しゆっくり読んでください。",
            phonetic="Mō sukoshi yukkuri yonde kudasai.",
            translation_pt="Leia um pouco mais devagar, por favor.",
            translation_en="Please read a little more slowly.",
        ),
        phrase(
            target="私は日本の音楽と料理が好きです。",
            phonetic="Watashi wa Nihon no ongaku to ryōri ga suki desu.",
            translation_pt="Eu gosto de música e culinária japonesas.",
            translation_en="I like Japanese music and cuisine.",
        ),
        phrase(
            target="クレアさんは日本語がとても上手ですね。",
            phonetic="Kurea-san wa Nihongo ga totemo jōzu desu ne.",
            translation_pt="Claire, seu japonês é muito bom!",
            translation_en="Claire, your Japanese is really good!",
        ),
    ],
)

u5_story = story(
    sid="ja_story_5",
    title_pt="Um Dia em Kyoto",
    title_en="A Day in Kyoto",
    subtitle_pt="Claire e Tom exploram templos tranquilos, provam doces de matcha e treinam pedidos em japonês.",
    subtitle_en="Claire and Tom explore quiet temples, try matcha sweets, and practice polite Japanese.",
    icon="torii",
    duration_min=4,
    xp_reward=45,
    lines=[
        story_nar(
            sid="jas5_1",
            text="朝七時です。クレアは早く起きて、ホテルの朝ごはんを食べます。",
            translation_pt="São sete da manhã. Claire acorda cedo e toma o café da manhã do hotel. (Asa shichiji desu. Kurea wa hayaku okite, hoteru no asagohan o tabemasu.)",
            translation_en="It is seven in the morning. Claire wakes up early and eats breakfast at the hotel. (Asa shichiji desu. Kurea wa hayaku okite, hoteru no asagohan o tabemasu.)",
            voice_id=0,
        ),
        story_dlg(
            sid="jas5_2",
            speaker="Claire",
            avatar="avatar_claire",
            text="トムさん、おはようございます！いっしょに京都のお寺へ行きませんか。",
            translation_pt="Bom dia, Tom! Vamos juntos a um templo em Kyoto? (Tomu-san, ohayō gozaimasu! Issho ni Kyōto no otera e ikimasen ka.)",
            translation_en="Good morning, Tom! Shall we go to a temple in Kyoto together? (Tomu-san, ohayō gozaimasu! Issho ni Kyōto no otera e ikimasen ka.)",
        ),
        story_dlg(
            sid="jas5_3",
            speaker="Tom",
            avatar="avatar_tom",
            text="ええ、ぜひ！ここは静かな庭ですね。写真が大好きです。",
            translation_pt="Sim, com certeza! Este jardim é muito tranquilo, né? Eu adoro fotografia. (Ee, zehi! Koko wa shizuka na niwa desu ne. Shashin ga daisuki desu.)",
            translation_en="Yes, definitely! This is a quiet garden, isn't it? I love photography. (Ee, zehi! Koko wa shizuka na niwa desu ne. Shashin ga daisuki desu.)",
        ),
        story_dlg(
            sid="jas5_4",
            speaker="Claire",
            avatar="avatar_claire",
            text="ちょっと待ってください、トムさん。この地図を見てください！",
            translation_pt="Espere um pouco, Tom. Olhe este mapa, por favor! (Chotto matte kudasai, Tomu-san. Kono chizu o mite kudasai!)",
            translation_en="Please wait a moment, Tom. Look at this map! (Chotto matte kudasai, Tomu-san. Kono chizu o mite kudasai!)",
        ),
        story_q(
            sid="jas5_q1",
            question_pt="O que Claire convida Tom para fazer de manhã?",
            question_en="What does Claire invite Tom to do in the morning?",
            options=[
                "Ir a um templo em Kyoto juntos",
                "Voltar para Tóquio de ônibus",
                "Assistir a um filme no quarto",
            ],
            correct_index=0,
        ),
        story_dlg(
            sid="jas5_5",
            speaker="Tom",
            avatar="avatar_tom",
            text="あ、近くに抹茶の店がありますよ。いっしょにお茶を飲みませんか。",
            translation_pt="Ah, há uma casa de chá matcha por perto! Vamos beber chá juntos? (A, chikaku ni matcha no mise ga arimasu yo. Issho ni ocha o nomimasen ka.)",
            translation_en="Oh, there's a matcha shop nearby! Shall we drink tea together? (A, chikaku ni matcha no mise ga arimasu yo. Issho ni ocha o nomimasen ka.)",
        ),
        story_dlg(
            sid="jas5_6",
            speaker="Claire",
            avatar="avatar_claire",
            text="いいですね！メニューを見せてください。この名前をゆっくり読んでください。",
            translation_pt="Ótima ideia! Mostre o cardápio, por favor. Leia este nome devagar, por favor. (Ii desu ne! Menyū o misete kudasai. Kono namae o yukkuri yonde kudasai.)",
            translation_en="Great! Please show me the menu. Please read this name slowly. (Ii desu ne! Menyū o misete kudasai. Kono namae o yukkuri yonde kudasai.)",
        ),
        story_dlg(
            sid="jas5_7",
            speaker="Tom",
            avatar="avatar_tom",
            text="「抹茶パフェ」ですよ。クレアさんは日本語の勉強がとても上手ですね。",
            translation_pt="É 'parfait de matcha'. Claire, você é muito boa nos estudos de japonês! ('Matcha pafe' desu yo. Kurea-san wa Nihongo no benkyō ga totemo jōzu desu ne.)",
            translation_en="It says 'matcha parfait'. Claire, you are really good at studying Japanese! ('Matcha pafe' desu yo. Kurea-san wa Nihongo no benkyō ga totemo jōzu desu ne.)",
        ),
        story_dlg(
            sid="jas5_8",
            speaker="Claire",
            avatar="avatar_claire",
            text="ありがとうございます！トムさんは日本の料理が好きですか。",
            translation_pt="Obrigada! Tom, você gosta de culinária japonesa? (Arigatō gozaimasu! Tomu-san wa Nihon no ryōri ga suki desu ka.)",
        translation_en="Thank you! Tom, do you like Japanese cuisine? (Arigatō gozaimasu! Tomu-san wa Nihon no ryōri ga suki desu ka.)",
        ),
        story_dlg(
            sid="jas5_9",
            speaker="Tom",
            avatar="avatar_tom",
            text="はい、大好きです！夜は晩ごはんを食べて、十時に寝ます。",
            translation_pt="Sim, eu adoro! À noite vamos jantar e eu durmo às dez horas. (Hai, daisuki desu! Yoru wa bangohan o tabete, jūji ni nemasu.)",
            translation_en="Yes, I love it! Tonight we'll have dinner, and I sleep at ten. (Hai, daisuki desu! Yoru wa bangohan o tabete, jūji ni nemasu.)",
        ),
        story_nar(
            sid="jas5_10",
            text="二人は静かな京都の一日をゆっくり楽しみました。",
            translation_pt="Os dois aproveitaram com calma um dia tranquilo em Kyoto. (Futari wa shizuka na Kyōto no ichinichi o yukkuri tanoshimimashita.)",
            translation_en="The two leisurely enjoyed a peaceful day in Kyoto. (Futari wa shizuka na Kyōto no ichinichi o yukkuri tanoshimimashita.)",
            voice_id=0,
        ),
        story_q(
            sid="jas5_q2",
            question_pt="Que horas Tom diz que costuma dormir à noite?",
            question_en="What time does Tom say he sleeps at night?",
            options=[
                "Às sete horas (七時)",
                "Às oito horas (八時)",
                "Às dez horas (十時)",
            ],
            correct_index=2,
        ),
        story_match(
            sid="jas5_match",
            pairs=[
                ("起きます (okimasu)", "Acordar"),
                ("寝ます (nemasu)", "Dormir"),
                ("待ってください (matte kudasai)", "Espere, por favor"),
                ("静か (shizuka)", "Tranquilo / Silencioso"),
                ("上手 (jōzu)", "Bom em / Habilidoso"),
            ],
        ),
    ],
)

u5_l1 = lesson(
    lid="ja_u5_l1",
    title_pt="Verbos do Dia a Dia",
    title_en="Everyday Verbs",
    icon="clock",
    xp_reward=35,
    vocab_items=[
        vocab(
            word="起きます",
            translation="Acordar / Levantar",
            phonetic="Okimasu (おきます)",
            example_sentence="毎朝六時に起きます。",
            example_translation="Acordo às seis todas as manhãs.",
        ),
        vocab(
            word="寝ます",
            translation="Dormir / Ir deitar",
            phonetic="Nemasu (ねます)",
            example_sentence="夜十一時に寝ます。",
            example_translation="Durmo às onze da noite.",
        ),
        vocab(
            word="食べます",
            translation="Comer",
            phonetic="Tabemasu (たべます)",
            example_sentence="レストランで晩ごはんを食べます。",
            example_translation="Como o jantar no restaurante.",
        ),
        vocab(
            word="飲みます",
            translation="Beber / Tomar",
            phonetic="Nomimasu (のみます)",
            example_sentence="朝、コーヒーを飲みます。",
            example_translation="De manhã bebo café.",
        ),
        vocab(
            word="毎朝",
            translation="Todas as manhãs",
            phonetic="Maiasa (まいあさ)",
            example_sentence="毎朝、公園を歩きます。",
            example_translation="Todas as manhãs caminho no parque.",
        ),
        vocab(
            word="毎日",
            translation="Todos os dias",
            phonetic="Mainichi (まいにち)",
            example_sentence="毎日日本語を勉強します。",
            example_translation="Estudo japonês todos os dias.",
        ),
    ],
    exercises=[
        ex_mc(
            eid="ja5_1_1",
            prompt_pt="Qual verbo significa \"acordar / levantar\"?",
            prompt_en="Which verb means \"to wake up\"?",
            source_text="Acordar",
            options=[
                choice("おきます (起きます)", "sun", "okimasu"),
                choice("ねます (寝ます)", "moon", "nemasu"),
                choice("たべます (食べます)", "ramen", "tabemasu"),
                choice("のみます (飲みます)", "tea", "nomimasu"),
            ],
            correct_answer="おきます (起きます)",
            explanation_pt="おきます (起きます) é acordar; ねます (寝ます) é dormir.",
            explanation_en="おきます (起きます) is to wake up; ねます (寝ます) is to sleep.",
        ),
        ex_fb(
            eid="ja5_1_2",
            prompt_pt="Complete a rotina da noite com o verbo adequado:",
            prompt_en="Complete the bedtime routine with the right verb:",
            source_text="毎日十時に ___。",
            audio_text="毎日十時に寝ます。",
            options=[
                choice("寝ます", subtext="nemasu (durmo)"),
                choice("食べます", subtext="tabemasu (como)"),
                choice("飲みます", subtext="nomimasu (bebo)"),
                choice("買います", subtext="kaimasu (compro)"),
            ],
            correct_answer="寝ます",
            explanation_pt="十時に寝ます significa 'durmo às dez horas'.",
            explanation_en="十時に寝ます means 'I go to sleep at ten o'clock'.",
        ),
        ex_wb(
            eid="ja5_1_3",
            prompt_pt='Monte em japonês: "Todas as manhãs eu como café da manhã"',
            prompt_en='Build in Japanese: "Every morning I eat breakfast"',
            source_text="Todas as manhãs eu como café da manhã",
            audio_text="毎朝朝ごはんを食べます。",
            word_bank=["毎朝", "朝ごはん", "を", "食べます", "寝ます", "毎日", "飲みます", "で"],
            accepted_answers=[
                "毎朝朝ごはんを食べます",
                "毎朝 朝ごはん を 食べます",
                "まいあさあさごはんをたべます",
            ],
            hint_pt="毎朝 (todas as manhãs) não leva partícula に.",
            hint_en="毎朝 (every morning) does not take the particle に.",
        ),
        ex_ls(
            eid="ja5_1_4",
            prompt_pt="Ouça e escolha a rotina descrita:",
            prompt_en="Listen and select the routine described:",
            audio_text="毎朝七時に起きます。",
            options=[
                "Acordo às sete todas as manhãs.",
                "Durmo às nove todas as noites.",
                "Bebo chá verde no almoço.",
            ],
            correct_answer="Acordo às sete todas as manhãs.",
            explanation_pt="毎朝 (maiasa) = todas as manhãs; 七時に (shichiji ni) = às sete; 起きます (okimasu) = acordo.",
            explanation_en="毎朝 = every morning; 七時に = at seven; 起きます = wake up.",
        ),
        ex_mp(
            eid="ja5_1_5",
            prompt_pt="Combine os verbos de rotina com o português:",
            prompt_en="Match the daily verbs to Portuguese:",
            pairs=[
                ("起きます (okimasu)", "Acordar"),
                ("寝ます (nemasu)", "Dormir"),
                ("食べます (tabemasu)", "Comer"),
                ("飲みます (nomimasu)", "Beber"),
                ("毎日 (mainichi)", "Todos os dias"),
            ],
        ),
        ex_sp(
            eid="ja5_1_6",
            prompt_pt="Fale sobre sua rotina matinal:",
            prompt_en="Speak about your morning routine:",
            source_text="毎朝おきます",
            audio_text="まいあさおきます",
            phonetic="Maiasa okimasu",
            accepted_answers=["毎朝おきます", "毎朝起きます", "まいあさおきます", "maiasa okimasu"],
        ),
        ex_tt(
            eid="ja5_1_7",
            prompt_pt='Escreva em japonês ou romaji: "Bebo água todos os dias"',
            prompt_en='Write in Japanese or romaji: "I drink water every day"',
            source_text="Bebo água todos os dias",
            accepted_answers=[
                "毎日水を飲みます",
                "まいにちみずをのみます",
                "mainichi mizu o nomimasu",
                "mainichi mizu wo nomimasu",
            ],
            hint_pt="毎日 (mainichi) + 水を (mizu o) + 飲みます (nomimasu).",
            hint_en="毎日 (mainichi) + 水を (mizu o) + 飲みます (nomimasu).",
        ),
    ],
)

u5_l2 = lesson(
    lid="ja_u5_l2",
    title_pt="Partícula を & Convites",
    title_en="Particle を & Invitations",
    icon="chat",
    xp_reward=35,
    vocab_items=[
        vocab(
            word="いっしょに",
            translation="Juntos",
            phonetic="Issho ni",
            example_sentence="いっしょに駅へ行きませんか。",
            example_translation="Vamos juntos para a estação?",
        ),
        vocab(
            word="昼ごはん",
            translation="Almoço",
            phonetic="Hirugohan (ひるごはん)",
            example_sentence="十二時に昼ごはんを食べます。",
            example_translation="Almoço ao meio-dia.",
        ),
        vocab(
            word="晩ごはん",
            translation="Jantar",
            phonetic="Bangohan (ばんごはん)",
            example_sentence="いっしょに晩ごはんを食べませんか。",
            example_translation="Vamos jantar juntos?",
        ),
        vocab(
            word="映画",
            translation="Filme",
            phonetic="Eiga (えいが)",
            example_sentence="週末に日本の映画を見ます。",
            example_translation="No fim de semana assisto a um filme japonês.",
        ),
        vocab(
            word="見ます",
            translation="Ver / Assistir",
            phonetic="Mimasu (みます)",
            example_sentence="テレビを見ます。",
            example_translation="Assisto à TV.",
        ),
        vocab(
            word="喫茶店",
            translation="Cafeteria tradicional",
            phonetic="Kissaten (きっさてん)",
            example_sentence="喫茶店でコーヒーを飲みませんか。",
            example_translation="Vamos tomar café na cafeteria?",
        ),
    ],
    exercises=[
        ex_mc(
            eid="ja5_2_1",
            prompt_pt="Qual terminação transforma um verbo -ます em um convite educado (\"Vamos...?\")?",
            prompt_en="Which ending turns a -ます verb into a polite invitation (\"Shall we...?\")?",
            source_text="いっしょに食べ ___。",
            options=[
                choice("ませんか", "chat", "-masen ka"),
                choice("ました", "clock", "-mashita"),
                choice("です", "book", "desu"),
                choice("ください", "hand_raise", "kudasai"),
            ],
            correct_answer="ませんか",
            explanation_pt="Trocar -ます por -ませんか cria um convite gentil: いっしょに食べませんか (Vamos comer juntos?).",
            explanation_en="Replacing -ます with -ませんか creates a polite invitation: いっしょに食べませんか.",
        ),
        ex_fb(
            eid="ja5_2_2",
            prompt_pt="Complete com a partícula de objeto direto:",
            prompt_en="Fill in the direct object particle:",
            source_text="いっしょにコーヒー ___ 飲みませんか。",
            audio_text="いっしょにコーヒーを飲みませんか。",
            options=[
                choice("を", subtext="o (objeto direto)"),
                choice("に", subtext="ni (tempo/alvo)"),
                choice("へ", subtext="e (direção)"),
                choice("か", subtext="ka (pergunta)"),
            ],
            correct_answer="を",
            explanation_pt="A partícula を (pronunciada 'o') conecta o objeto direto (コーヒー) ao verbo (飲みませんか).",
            explanation_en="The particle を (pronounced 'o') connects the direct object (コーヒー) to the verb.",
        ),
        ex_wb(
            eid="ja5_2_3",
            prompt_pt='Monte em japonês: "Vamos assistir a um filme juntos?"',
            prompt_en='Build in Japanese: "Shall we watch a movie together?"',
            source_text="Vamos assistir a um filme juntos?",
            audio_text="いっしょに映画を見ませんか。",
            word_bank=["いっしょに", "映画", "を", "見ませんか", "昼ごはん", "食べます", "で", "寝ませんか"],
            accepted_answers=[
                "いっしょに映画を見ませんか",
                "いっしょに 映画 を 見ませんか",
                "いっしょにえいがをみませんか",
            ],
            hint_pt="Comece com いっしょに e termine com 見ませんか.",
            hint_en="Start with いっしょに and finish with 見ませんか.",
        ),
        ex_ls(
            eid="ja5_2_4",
            prompt_pt="Ouça o convite e escolha o que a pessoa propõe:",
            prompt_en="Listen to the invitation and pick what is proposed:",
            audio_text="いっしょに昼ごはんを食べませんか。",
            options=[
                "Almoçar juntos",
                "Jantar no hotel",
                "Comprar um bilhete de metrô",
            ],
            correct_answer="Almoçar juntos",
            explanation_pt="昼ごはん (hirugohan) significa almoço; 晩ごはん é jantar.",
            explanation_en="昼ごはん (hirugohan) means lunch; 晩ごはん means dinner.",
        ),
        ex_mp(
            eid="ja5_2_5",
            prompt_pt="Combine o vocabulário de convites:",
            prompt_en="Match the invitation vocabulary:",
            pairs=[
                ("いっしょに (issho ni)", "Juntos"),
                ("昼ごはん (hirugohan)", "Almoço"),
                ("晩ごはん (bangohan)", "Jantar"),
                ("映画 (eiga)", "Filme"),
                ("見ます (mimasu)", "Ver / Assistir"),
            ],
        ),
        ex_dl(
            eid="ja5_2_6",
            prompt_pt="Maya convida você para tomar café. Aceite com entusiasmo!",
            prompt_en="Maya invites you for coffee. Accept warmly!",
            speaker_name="Maya",
            speaker_voice_id=1,
            source_text="いっしょにコーヒーを飲みませんか。",
            audio_text="いっしょにコーヒーを飲みませんか。",
            reply_prefix="Você:",
            options=[
                choice("ええ、いいですね！飲みましょう。", subtext="Ee, ii desu ne! Nomimashō."),
                choice("いいえ、毎朝七時に起きます。", subtext="Iie, maiasa shichiji ni okimasu."),
                choice("はい、パスポートを見せてください。", subtext="Hai, pasupōto o misete kudasai."),
            ],
            correct_answer="ええ、いいですね！飲みましょう。",
            explanation_pt="'ええ、いいですね！' (Sim, ótima ideia!) é a forma mais natural de aceitar um convite com 〜ませんか.",
            explanation_en="'ええ、いいですね！' (Yes, sounds great!) is the natural way to accept a 〜ませんか invitation.",
        ),
        ex_sp(
            eid="ja5_2_7",
            prompt_pt="Convide um amigo para jantar em voz alta:",
            prompt_en="Invite a friend to dinner aloud:",
            source_text="いっしょに晩ごはんを食べませんか",
            audio_text="いっしょにばんごはんをたべませんか",
            phonetic="Issho ni bangohan o tabemasen ka",
            accepted_answers=[
                "いっしょに晩ごはんを食べませんか",
                "いっしょにばんごはんをたべませんか",
                "issho ni bangohan o tabemasen ka",
            ],
        ),
    ],
)

u5_l3 = lesson(
    lid="ja_u5_l3",
    title_pt="Pedidos com 〜てください",
    title_en="Requests with 〜てください",
    icon="hand_raise",
    xp_reward=35,
    vocab_items=[
        vocab(
            word="待ってください",
            translation="Espere, por favor",
            phonetic="Matte kudasai (まってください)",
            example_sentence="すみません、ちょっと待ってください。",
            example_translation="Com licença, espere um instante, por favor.",
        ),
        vocab(
            word="書いてください",
            translation="Escreva, por favor",
            phonetic="Kaite kudasai (かいてください)",
            example_sentence="ここに名前を書いてください。",
            example_translation="Escreva seu nome aqui, por favor.",
        ),
        vocab(
            word="読んでください",
            translation="Leia, por favor",
            phonetic="Yonde kudasai (よんでください)",
            example_sentence="この本を読んでください。",
            example_translation="Leia este livro, por favor.",
        ),
        vocab(
            word="見せてください",
            translation="Mostre, por favor",
            phonetic="Misete kudasai (みせてください)",
            example_sentence="切符を見せてください。",
            example_translation="Mostre seu bilhete, por favor.",
        ),
        vocab(
            word="ゆっくり",
            translation="Devagar / Com calma",
            phonetic="Yukkuri",
            example_sentence="もう少しゆっくり話してください。",
            example_translation="Fale um pouco mais devagar, por favor.",
        ),
        vocab(
            word="ちょっと",
            translation="Um pouco / Um instante",
            phonetic="Chotto",
            example_sentence="ちょっと見てください。",
            example_translation="Dê uma olhadinha, por favor.",
        ),
    ],
    exercises=[
        ex_mc(
            eid="ja5_3_1",
            prompt_pt="O que significa ちょっと待ってください?",
            prompt_en="What does ちょっと待ってください mean?",
            source_text="ちょっと待ってください。",
            audio_text="ちょっとまってください。",
            options=[
                "Espere um pouco, por favor.",
                "Leia este livro, por favor.",
                "Escreva seu endereço, por favor.",
                "Beba café devagar, por favor.",
            ],
            correct_answer="Espere um pouco, por favor.",
            explanation_pt="待って é a forma -て de 待つ (esperar). 待ってください = Espere, por favor.",
            explanation_en="待って is the -て form of 待つ (wait). 待ってください = Please wait.",
        ),
        ex_fb(
            eid="ja5_3_2",
            prompt_pt="Complete o pedido no balcão para que a pessoa escreva o nome:",
            prompt_en="Complete the request asking someone to write their name:",
            source_text="ここに名前を ___ ください。",
            audio_text="ここに名前を書いてください。",
            options=[
                choice("書いて", subtext="kaite (escrever)"),
                choice("待って", subtext="matte (esperar)"),
                choice("飲んで", subtext="nonde (beber)"),
                choice("寝て", subtext="nete (dormir)"),
            ],
            correct_answer="書いて",
            explanation_pt="O verbo 書く (escrever) na forma -て vira 書いて: 書いてください.",
            explanation_en="The verb 書く (write) becomes 書いて in the -て form: 書いてください.",
        ),
        ex_wb(
            eid="ja5_3_3",
            prompt_pt='Monte em japonês: "Por favor, fale devagar"',
            prompt_en='Build in Japanese: "Please speak slowly"',
            source_text="Por favor, fale devagar",
            audio_text="ゆっくり話してください。",
            word_bank=["ゆっくり", "話して", "ください", "待って", "読んで", "ちょっと", "を"],
            accepted_answers=[
                "ゆっくり話してください",
                "ゆっくり 話して ください",
                "ゆっくりはなしてください",
            ],
            hint_pt="Advérbio (ゆっくり) + forma -て de 話す (話して) + ください.",
            hint_en="Adverb (ゆっくり) + -て form of 話す (話して) + ください.",
        ),
        ex_ls(
            eid="ja5_3_4",
            prompt_pt="Ouça a instrução da professora e selecione o pedido certo:",
            prompt_en="Listen to the teacher's instruction and select the right meaning:",
            audio_text="次のページをゆっくり読んでください。",
            options=[
                "Leia a próxima página devagar, por favor.",
                "Mostre seu passaporte no balcão, por favor.",
                "Espere na plataforma cinco, por favor.",
            ],
            correct_answer="Leia a próxima página devagar, por favor.",
            explanation_pt="読む (ler) vira 読んで na forma -て; ゆっくり = devagar.",
            explanation_en="読む (read) becomes 読んで in the -て form; ゆっくり = slowly.",
        ),
        ex_mp(
            eid="ja5_3_5",
            prompt_pt="Combine cada pedido em 〜てください:",
            prompt_en="Match each 〜てください request:",
            pairs=[
                ("待ってください (matte kudasai)", "Espere, por favor"),
                ("書いてください (kaite kudasai)", "Escreva, por favor"),
                ("読んでください (yonde kudasai)", "Leia, por favor"),
                ("見せてください (misete kudasai)", "Mostre, por favor"),
                ("ゆっくり (yukkuri)", "Devagar"),
            ],
        ),
        ex_sp(
            eid="ja5_3_6",
            prompt_pt="Peça em voz alta para mostrarem o cardápio:",
            prompt_en="Ask someone aloud to show you the menu:",
            source_text="メニューを見せてください",
            audio_text="メニューをみせてください",
            phonetic="Menyū o misete kudasai",
            accepted_answers=[
                "メニューを見せてください",
                "メニューをみせてください",
                "menyū o misete kudasai",
                "menyu o misete kudasai",
            ],
        ),
        ex_lt(
            eid="ja5_3_7",
            prompt_pt="Ouça e digite o pedido em japonês ou romaji:",
            prompt_en="Listen and type the request in Japanese or romaji:",
            audio_text="ちょっと待ってください",
            accepted_answers=[
                "ちょっと待ってください",
                "ちょっとまってください",
                "chotto matte kudasai",
            ],
            hint_pt="chotto (ちょっと) + matte (まって) + kudasai (ください).",
            hint_en="chotto (ちょっと) + matte (まって) + kudasai (ください).",
        ),
    ],
)

u5_l4 = lesson(
    lid="ja_u5_l4",
    title_pt="Gostos, Hobbies & Adjetivos な",
    title_en="Likes, Hobbies & な-Adjectives",
    icon="heart_emblem",
    xp_reward=35,
    vocab_items=[
        vocab(
            word="好き",
            translation="Gostar / Favorito",
            phonetic="Suki (すき)",
            example_sentence="日本の音楽が好きです。",
            example_translation="Eu gosto de música japonesa.",
        ),
        vocab(
            word="上手",
            translation="Habilidoso / Bom em",
            phonetic="Jōzu (じょうず)",
            example_sentence="姉は料理がとても上手です。",
            example_translation="Minha irmã mais velha cozinha muito bem.",
        ),
        vocab(
            word="音楽",
            translation="Música",
            phonetic="Ongaku (おんがく)",
            example_sentence="毎日、音楽を聞きます。",
            example_translation="Todos os dias ouço música.",
        ),
        vocab(
            word="料理",
            translation="Culinária / Comida",
            phonetic="Ryōri (りょうり)",
            example_sentence="どんな料理が好きですか。",
            example_translation="De que tipo de culinária você gosta?",
        ),
        vocab(
            word="写真",
            translation="Fotografia / Foto",
            phonetic="Shashin (しゃしん)",
            example_sentence="旅行で写真をたくさん撮りました。",
            example_translation="Tirei muitas fotos na viagem.",
        ),
        vocab(
            word="静か",
            translation="Silencioso / Calmo",
            phonetic="Shizuka (しずか)",
            example_sentence="ここはとても静かな公園です。",
            example_translation="Este é um parque muito calmo.",
        ),
    ],
    exercises=[
        ex_mc(
            eid="ja5_4_1",
            prompt_pt="Qual partícula é usada antes de 好きです (gostar) e 上手です (ser bom em)?",
            prompt_en="Which particle goes before 好きです (like) and 上手です (good at)?",
            source_text="音楽 ___ 好きです。",
            options=[
                choice("が", "heart_emblem", "ga"),
                choice("を", "chat", "o"),
                choice("で", "compass", "de"),
                choice("へ", "plane", "e"),
            ],
            correct_answer="が",
            explanation_pt="Como 好き e 上手 são adjetivos -な, o objeto de gosto ou habilidade usa a partícula が!",
            explanation_en="Because 好き and 上手 are な-adjectives, the liked item or skill takes the particle が!",
        ),
        ex_fb(
            eid="ja5_4_2",
            prompt_pt="Complete conectando o adjetivo -な ao substantivo 'lugar' (所):",
            prompt_en="Link the な-adjective to the noun 'place' (所):",
            source_text="京都は静か ___ 所ですね。",
            audio_text="京都は静かな所ですね。",
            options=[
                choice("な", subtext="na (conector de adjetivo -な)"),
                choice("い", subtext="i"),
                choice("を", subtext="o"),
                choice("に", subtext="ni"),
            ],
            correct_answer="な",
            explanation_pt="Adjetivos -な como 静か (calmo) e 好き (favorito) usam な antes de substantivos: 静かな所.",
            explanation_en="な-adjectives like 静か (quiet) keep な directly before a noun: 静かな所.",
        ),
        ex_wb(
            eid="ja5_4_3",
            prompt_pt='Monte em japonês: "Eu gosto de culinária japonesa"',
            prompt_en='Build in Japanese: "I like Japanese cuisine"',
            source_text="Eu gosto de culinária japonesa",
            audio_text="日本の料理が好きです。",
            word_bank=["日本", "の", "料理", "が", "好き", "です", "を", "上手", "音楽"],
            accepted_answers=[
                "日本の料理が好きです",
                "日本 の 料理 が 好き です",
                "にほんのりょうりがすきです",
            ],
            hint_pt="Use 日本の料理 (culinária do Japão) + が + 好きです.",
            hint_en="Use 日本の料理 (Japanese cuisine) + が + 好きです.",
        ),
        ex_ls(
            eid="ja5_4_4",
            prompt_pt="Ouça o elogio e identifique a habilidade mencionada:",
            prompt_en="Listen to the compliment and identify the skill:",
            audio_text="マヤさんは写真がとても上手ですね。",
            options=[
                "Maya é muito boa em fotografia.",
                "Maya mora em uma rua silenciosa.",
                "Maya ouve música clássica de manhã.",
            ],
            correct_answer="Maya é muito boa em fotografia.",
            explanation_pt="写真 (shashin) = fotografia; とても上手ですね = é muito habilidosa!",
            explanation_en="写真 (shashin) = photography; とても上手ですね = very skilled indeed!",
        ),
        ex_mp(
            eid="ja5_4_5",
            prompt_pt="Combine gostos e adjetivos -な:",
            prompt_en="Match the hobbies and な-adjectives:",
            pairs=[
                ("好き (suki)", "Gostar"),
                ("上手 (jōzu)", "Bom em / Hábil"),
                ("音楽 (ongaku)", "Música"),
                ("料理 (ryōri)", "Culinária"),
                ("静か (shizuka)", "Silencioso / Calmo"),
            ],
        ),
        ex_sp(
            eid="ja5_4_6",
            prompt_pt="Diga em voz alta que você gosta de música:",
            prompt_en="Say aloud that you like music:",
            source_text="音楽が好きです",
            audio_text="おんがくがすきです",
            phonetic="Ongaku ga suki desu",
            accepted_answers=["音楽が好きです", "おんがくがすきです", "ongaku ga suki desu"],
        ),
        ex_tt(
            eid="ja5_4_7",
            prompt_pt='Escreva em japonês ou romaji: "Gosto de fotos"',
            prompt_en='Write in Japanese or romaji: "I like photos"',
            source_text="Gosto de fotos",
            accepted_answers=[
                "写真が好きです",
                "しゃしんがすきです",
                "shashin ga suki desu",
            ],
            hint_pt="写真 (shashin) + が + 好きです (suki desu).",
            hint_en="写真 (shashin) + が + 好きです (suki desu).",
        ),
    ],
)

u5_l5 = lesson(
    lid="ja_u5_l5",
    title_pt="Revisão Verbos & Rotina",
    title_en="Verbs & Routine Review",
    kind="review",
    icon="medal_gold",
    xp_reward=45,
    vocab_items=[
        vocab(
            word="読みます",
            translation="Ler",
            phonetic="Yomimasu (よみます)",
            example_sentence="毎朝、新聞を読みます。",
            example_translation="Leio jornal todas as manhãs.",
        ),
        vocab(
            word="書きます",
            translation="Escrever",
            phonetic="Kakimasu (かきます)",
            example_sentence="ノートに漢字を書きます。",
            example_translation="Escrevo kanji no caderno.",
        ),
        vocab(
            word="聞きます",
            translation="Ouvir / Perguntar",
            phonetic="Kikimasu (ききます)",
            example_sentence="電車で音楽を聞きます。",
            example_translation="Ouço música no trem.",
        ),
        vocab(
            word="スポーツ",
            translation="Esportes",
            phonetic="Supōtsu",
            example_sentence="どんなスポーツが好きですか。",
            example_translation="De que esportes você gosta?",
        ),
        vocab(
            word="趣味",
            translation="Hobby / Passatempo",
            phonetic="Shumi (しゅみ)",
            example_sentence="私の趣味は写真です。",
            example_translation="Meu hobby é fotografia.",
        ),
        vocab(
            word="とても",
            translation="Muito",
            phonetic="Totemo",
            example_sentence="この料理はとてもおいしいです。",
            example_translation="Esta comida está muito deliciosa.",
        ),
    ],
    exercises=[
        ex_mc(
            eid="ja5_5_1",
            prompt_pt="Qual é a forma -てください correta do verbo 読みます (ler)?",
            prompt_en="Which is the correct -てください form of 読みます (read)?",
            source_text="読みます → ___ ください",
            options=[
                choice("読んで", "book", "yonde"),
                choice("読みて", "warning", "yomite"),
                choice("読って", "warning", "yotte"),
                choice("読いて", "warning", "yoite"),
            ],
            correct_answer="読んで",
            explanation_pt="Verbos cuja raiz de dicionário termina em -む (読む) formam -んで: 読んでください.",
            explanation_en="Verbs ending in -む (読む) form -んで in the -て form: 読んでください.",
        ),
        ex_fb(
            eid="ja5_5_2",
            prompt_pt="Complete a frase sobre seu hobby:",
            prompt_en="Complete the sentence about your hobby:",
            source_text="私の ___ はスポーツと音楽です。",
            audio_text="私の趣味はスポーツと音楽です。",
            options=[
                choice("趣味", subtext="shumi (hobby)"),
                choice("出口", subtext="deguchi (saída)"),
                choice("切符", subtext="kippu (bilhete)"),
                choice("鍵", subtext="kagi (chave)"),
            ],
            correct_answer="趣味",
            explanation_pt="私の趣味は〜です significa 'Meu hobby é...'.",
            explanation_en="私の趣味は〜です means 'My hobby is...'.",
        ),
        ex_wb(
            eid="ja5_5_3",
            prompt_pt='Monte em japonês: "Leio um livro todas as manhãs"',
            prompt_en='Build in Japanese: "I read a book every morning"',
            source_text="Leio um livro todas as manhãs",
            audio_text="毎朝本を読みます。",
            word_bank=["毎朝", "本", "を", "読みます", "書きます", "が", "寝ます"],
            accepted_answers=[
                "毎朝本を読みます",
                "毎朝 本 を 読みます",
                "まいあさほんをよみます",
            ],
            hint_pt="毎朝 + 本 (livro) + を + 読みます.",
            hint_en="毎朝 + 本 (book) + を + 読みます.",
        ),
        ex_ls(
            eid="ja5_5_4",
            prompt_pt="Ouça e escolha o significado exato:",
            prompt_en="Listen and select the exact meaning:",
            audio_text="いっしょにスポーツをしませんか。",
            options=[
                "Vamos praticar esportes juntos?",
                "Você cozinha muito bem?",
                "Espere no restaurante, por favor.",
            ],
            correct_answer="Vamos praticar esportes juntos?",
            explanation_pt="いっしょに + スポーツをしませんか é um convite para praticar esportes juntos.",
            explanation_en="いっしょに + スポーツをしませんか invites someone to do sports together.",
        ),
        ex_mp(
            eid="ja5_5_5",
            prompt_pt="Revisão N4 — associe verbos e hobbies:",
            prompt_en="N4 Review — match verbs and hobbies:",
            pairs=[
                ("読みます (yomimasu)", "Ler"),
                ("書きます (kakimasu)", "Escrever"),
                ("聞きます (kikimasu)", "Ouvir / Perguntar"),
                ("スポーツ (supōtsu)", "Esportes"),
                ("趣味 (shumi)", "Hobby"),
            ],
        ),
        ex_dl(
            eid="ja5_5_6",
            prompt_pt="Claire pergunta qual é o seu passatempo. Responda:",
            prompt_en="Claire asks what your hobby is. Answer naturally:",
            speaker_name="Claire",
            speaker_voice_id=2,
            source_text="趣味は何ですか。",
            audio_text="趣味は何ですか。",
            reply_prefix="Você:",
            options=[
                choice("音楽を聞くことです。ピアノも好きです。", subtext="Ongaku o kiku koto desu. Piano mo suki desu."),
                choice("明日の朝ごはんは七時です。", subtext="Ashita no asagohan wa shichiji desu."),
                choice("右に曲がって、切符を買ってください。", subtext="Migi ni magatte, kippu o katte kudasai."),
            ],
            correct_answer="音楽を聞くことです。ピアノも好きです。",
            explanation_pt="音楽を聞くこと (ouvir música) e ピアノも好きです (também gosto de piano) respondem sobre hobbies.",
            explanation_en="音楽を聞くこと (listening to music) and ピアノも好きです naturally answer about hobbies.",
        ),
        ex_sp(
            eid="ja5_5_7",
            prompt_pt="Pratique o pedido em voz alta:",
            prompt_en="Practice the polite request aloud:",
            source_text="ここにお名前を書いてください",
            audio_text="ここにおなまえをかいてください",
            phonetic="Koko ni onamae o kaite kudasai",
            accepted_answers=[
                "ここにお名前を書いてください",
                "ここにおなまえをかいてください",
                "koko ni onamae o kaite kudasai",
            ],
        ),
        ex_lt(
            eid="ja5_5_8",
            prompt_pt="Ouça e digite em japonês ou romaji:",
            prompt_en="Listen and type in Japanese or romaji:",
            audio_text="日本語がとても上手ですね",
            accepted_answers=[
                "日本語がとても上手ですね",
                "にほんごがとてもじょうずですね",
                "nihongo ga totemo jōzu desu ne",
                "nihongo ga totemo jozu desu ne",
            ],
            hint_pt="nihongo ga totemo jōzu desu ne.",
            hint_en="nihongo ga totemo jōzu desu ne.",
        ),
    ],
)

u5 = unit(
    uid="ja_u5",
    number=5,
    section=SECTION_2,
    section_title_pt=SECTION_2_TITLE_PT,
    section_title_en=SECTION_2_TITLE_EN,
    cefr=CEFR_N4,
    title_pt="Rotina Diária & Verbos ます・て",
    title_en="Daily Routine & Masu/Te Verbs",
    subtitle_pt=(
        "Verbos cotidianos em -ます, convites com 〜ませんか, pedidos 〜てください e adjetivos -な."
    ),
    subtitle_en=(
        "Daily -ます verbs, 〜ませんか invitations, 〜てください requests, and な-adjectives."
    ),
    theme_color="#7C3AED",
    chest_id="ja_u5_chest",
    guidebook=u5_guidebook,
    story=u5_story,
    lessons=[u5_l1, u5_l2, u5_l3, u5_l4, u5_l5],
)


# ---------------------------------------------------------------------------
# Unit 6: Passado, Planos & Cultura Japonesa / Past Tense, Plans & Japanese Culture (JLPT N4)
# ---------------------------------------------------------------------------

u6_guidebook = guidebook(
    overview_pt=(
        "Na unidade final da jornada JLPT N5–N4, você relata o que fez ou deixou de fazer no "
        "passado (〜ました / 〜ませんでした), mergulha nas estações do ano e nos banhos termais "
        "onsen, domina expressões de trabalho e cortesia formal (お疲れ様) e expressa desejos "
        "(〜たいです) e planos futuros (〜つもりです)."
    ),
    overview_en=(
        "In the capstone JLPT N5–N4 unit, you narrate what you did or didn't do in the past "
        "(〜ました / 〜ませんでした), explore Japanese seasons and onsen hot springs, master "
        "workplace courtesy (お疲れ様), and express desires (〜たいです) and plans (〜つもりです)."
    ),
    tips=[
        tip(
            title_pt="Passado afirmativo (〜ました) e negativo (〜ませんでした)",
            title_en="Past affirmative (〜ました) and negative (〜ませんでした)",
            body_pt=(
                "Para colocar qualquer verbo polido no passado afirmativo, troque -ます por -ました: "
                "行きます → 行きました (fui), 食べます → 食べました (comi). No negativo passado, "
                "troque -ます por -ませんでした: 行きませんでした (não fui), 見ませんでした (não vi). "
                "Palavras como 昨日 (きのう / ontem) e 先週 (せんしゅう / semana passada) pedem esse tempo verbal!"
            ),
            body_en=(
                "To put any polite verb in the affirmative past, swap -ます for -ました: 行きます → "
                "行きました (went), 食べます → 食べました (ate). For the past negative, swap -ます for "
                "-ませんでした: 行きませんでした (didn't go). Time words like 昨日 (yesterday) and 先週 "
                "(last week) naturally pair with the past tense."
            ),
        ),
        tip(
            title_pt="Estações (四季), Onsen (温泉) e Etiqueta no Trabalho (お疲れ様)",
            title_en="Seasons (四季), Onsen (温泉) & Workplace Etiquette (お疲れ様)",
            body_pt=(
                "O Japão celebra as quatro estações: 春 (primavera, com cerejeiras 桜), 夏 (verão, com "
                "festivais 夏祭り e fogos 花火), 秋 (outono) e 冬 (inverno, ideal para águas termais 温泉). "
                "No ambiente de trabalho (仕事 / 会社), diga 失礼します ao entrar ou sair de uma sala e "
                "お疲れ様です (Otsukaresama desu) para reconhecer o esforço dos colegas."
            ),
            body_en=(
                "Japan celebrates the four seasons: 春 (spring, with cherry blossoms 桜), 夏 (summer, "
                "with festivals and fireworks 花火), 秋 (autumn), and 冬 (winter, prime season for 温泉 "
                "hot springs). At work (仕事 / 会社), say 失礼します when entering/leaving and お疲れ様です "
                "to thank colleagues for their hard work."
            ),
        ),
        tip(
            title_pt="Desejos com 〜たいです e planos firmes com 〜つもりです",
            title_en="Desires with 〜たいです and concrete plans with 〜つもりです",
            body_pt=(
                "Para dizer que você QUER fazer algo, substitua -ます por -たいです: 行きます → "
                "行きたいです (quero ir), 食べます → 食べたいです (quero comer). Para expressar uma "
                "intenção ou plano decidido, use o verbo na forma de dicionário + つもりです: "
                "来年、日本へ行くつもりです (Ano que vem, pretendo ir ao Japão)."
            ),
            body_en=(
                "To express what you WANT to do, replace -ます with -たいです: 行きます → 行きたいです "
                "(I want to go), 食べます → 食べたいです (I want to eat). To express a firm plan, "
                "attach つもりです to the plain dictionary verb: 来年、日本へ行くつもりです (I plan to go to Japan next year)."
            ),
        ),
    ],
    key_phrases=[
        phrase(
            target="昨日、友達と京都へ行きました。",
            phonetic="Kinō, tomodachi to Kyōto e ikimashita.",
            translation_pt="Ontem fui para Kyoto com um amigo.",
            translation_en="Yesterday I went to Kyoto with a friend.",
        ),
        phrase(
            target="先週は忙しくて、どこへも行きませんでした。",
            phonetic="Senshū wa isogashikute, doko e mo ikimasen deshita.",
            translation_pt="Na semana passada estive ocupado e não fui a lugar nenhum.",
            translation_en="Last week I was busy and didn't go anywhere.",
        ),
        phrase(
            target="春に桜を見て、冬に温泉に入りました。",
            phonetic="Haru ni sakura o mite, fuyu ni onsen ni hairimashita.",
            translation_pt="Na primavera vi cerejeiras e no inverno entrei em um onsen.",
            translation_en="In spring I saw cherry blossoms, and in winter I soaked in an onsen.",
        ),
        phrase(
            target="今日も一日お疲れ様でした！",
            phonetic="Kyō mo ichinichi otsukaresama deshita!",
            translation_pt="Bom trabalho pelo dia de hoje também!",
            translation_en="Thank you for your hard work today as well!",
        ),
        phrase(
            target="秋にもう一度日本へ行きたいです。",
            phonetic="Aki ni mō ichido Nihon e ikitai desu.",
            translation_pt="No outono quero ir ao Japão mais uma vez.",
            translation_en="In autumn I want to go to Japan once again.",
        ),
        phrase(
            target="来年、東京で仕事をするつもりです。",
            phonetic="Rainen, Tōkyō de shigoto o suru tsumori desu.",
            translation_pt="No ano que vem, pretendo trabalhar em Tóquio.",
            translation_en="Next year, I intend to work in Tokyo.",
        ),
    ],
)

u6_story = story(
    sid="ja_story_6",
    title_pt="Festival de Verão",
    title_en="Summer Festival",
    subtitle_pt="Maya, Leo e Claire reúnem-se em um festival tradicional de verão sob fogos de artifício.",
    subtitle_en="Maya, Leo, and Claire gather at a traditional summer festival under the fireworks.",
    icon="spark",
    duration_min=5,
    xp_reward=50,
    lines=[
        story_nar(
            sid="jas6_1",
            text="夏の夜です。マヤ、レオ、クレアの三人は浅草の夏祭りに来ました。",
            translation_pt="É noite de verão. Maya, Leo e Claire vieram juntos ao festival de verão de Asakusa. (Natsu no yoru desu. Maya, Reo, Kurea no sannin wa Asakusa no natsumatsuri ni kimashita.)",
            translation_en="It is a summer night. Maya, Leo, and Claire came to the Asakusa summer festival. (Natsu no yoru desu. Maya, Reo, Kurea no sannin wa Asakusa no natsumatsuri ni kimashita.)",
            voice_id=0,
        ),
        story_dlg(
            sid="jas6_2",
            speaker="Maya",
            avatar="avatar_maya",
            text="わあ、クレアさんの浴衣がとてもきれいですね！どこで買いましたか。",
            translation_pt="Nossa, Claire, seu yukata é muito bonito! Onde você comprou? (Waa, Kurea-san no yukata ga totemo kirei desu ne! Doko de kaimashita ka.)",
            translation_en="Wow, Claire, your yukata is so pretty! Where did you buy it? (Waa, Kurea-san no yukata ga totemo kirei desu ne! Doko de kaimashita ka.)",
        ),
        story_dlg(
            sid="jas6_3",
            speaker="Claire",
            avatar="avatar_claire",
            text="ありがとうございます！昨日、駅の近くの店で借りました。買わなかったんですよ。",
            translation_pt="Obrigada! Ontem eu aluguei em uma loja perto da estação. Não cheguei a comprar. (Arigatō gozaimasu! Kinō, eki no chikaku no mise de karimashita. Kawanakatta n desu yo.)",
            translation_en="Thank you! Yesterday I rented it at a shop near the station. I didn't buy it. (Arigatō gozaimasu! Kinō, eki no chikaku no mise de karimashita. Kawanakatta n desu yo.)",
        ),
        story_dlg(
            sid="jas6_4",
            speaker="Leo",
            avatar="avatar_leo",
            text="昼に二人とも神社へ行きましたか。私は仕事があって、行きませんでした。",
            translation_pt="Vocês duas foram ao santuário à tarde? Eu tive trabalho, então não fui. (Hiru ni futari tomo jinja e ikimashita ka. Watashi wa shigoto ga atte, ikimasen deshita.)",
            translation_en="Did you two go to the shrine during the day? I had work, so I didn't go. (Hiru ni futari tomo jinja e ikimashita ka. Watashi wa shigoto ga atte, ikimasen deshita.)",
        ),
        story_q(
            sid="jas6_q1",
            question_pt="Por que Leo não foi ao santuário durante o dia?",
            question_en="Why didn't Leo go to the shrine during the day?",
            options=[
                "Ele perdeu o trem-bala",
                "Ele teve trabalho",
                "Ele preferiu ir ao hotel",
            ],
            correct_index=1,
        ),
        story_dlg(
            sid="jas6_5",
            speaker="Maya",
            avatar="avatar_maya",
            text="レオさん、今日もお仕事お疲れ様でした！はい、さっきお参りしましたよ。",
            translation_pt="Leo, bom trabalho hoje também! Sim, fomos rezar no santuário agorinha. (Reo-san, kyō mo oshigoto otsukaresama deshita! Hai, sakki omairi shimashita yo.)",
            translation_en="Leo, great work today too! Yes, we visited the shrine just earlier. (Reo-san, kyō mo oshigoto otsukaresama deshita! Hai, sakki omairi shimashita yo.)",
        ),
        story_dlg(
            sid="jas6_6",
            speaker="Claire",
            avatar="avatar_claire",
            text="それから屋台でたこ焼きを食べました！レオさんも何か食べたいですか。",
            translation_pt="Depois comemos takoyaki nas barraquinhas! Você quer comer alguma coisa também, Leo? (Sorekara yatai de takoyaki o tabemashita! Reo-san mo nanika tabetai desu ka.)",
            translation_en="Then we ate takoyaki at the food stalls! Do you want to eat something too, Leo? (Sorekara yatai de takoyaki o tabemashita! Reo-san mo nanika tabetai desu ka.)",
        ),
        story_dlg(
            sid="jas6_7",
            speaker="Leo",
            avatar="avatar_leo",
            text="はい、冷たいかき氷が食べたいです！花火は八時からですね。",
            translation_pt="Sim, quero comer raspadinha gelada! Os fogos de artifício são às oito, né? (Hai, tsumetai kakigōri ga tabetai desu! Hanabi wa hachiji kara desu ne.)",
            translation_en="Yes, I want to eat cold shaved ice! The fireworks start at eight, right? (Hai, tsumetai kakigōri ga tabetai desu! Hanabi wa hachiji kara desu ne.)",
        ),
        story_q(
            sid="jas6_q2",
            question_pt="O que Leo diz que quer comer no festival?",
            question_en="What does Leo say he wants to eat at the festival?",
            options=[
                "Raspadinha (かき氷)",
                "Lámen quente (ラーメン)",
                "Bolo de chocolate (ケーキ)",
            ],
            correct_index=0,
        ),
        story_dlg(
            sid="jas6_8",
            speaker="Maya",
            avatar="avatar_maya",
            text="見てください！大きな花火が上がりました！本当にきれいですね。",
            translation_pt="Olhem! Subiram grandes fogos de artifício! Está realmente lindo! (Mite kudasai! Ōkina hanabi ga agarimashita! Hontō ni kirei desu ne.)",
            translation_en="Look! Huge fireworks went up! They are truly beautiful! (Mite kudasai! Ōkina hanabi ga agarimashita! Hontō ni kirei desu ne.)",
        ),
        story_dlg(
            sid="jas6_9",
            speaker="Claire",
            avatar="avatar_claire",
            text="夏も最高ですが、私は秋に箱根の温泉へ行くつもりです。",
            translation_pt="O verão também é incrível, mas no outono pretendo ir às termas de Hakone. (Natsu mo saikō desu ga, watashi wa aki ni Hakone no onsen e iku tsumori desu.)",
            translation_en="Summer is great too, and in autumn I intend to go to Hakone's hot springs. (Natsu mo saikō desu ga, watashi wa aki ni Hakone no onsen e iku tsumori desu.)",
        ),
        story_dlg(
            sid="jas6_10",
            speaker="Leo",
            avatar="avatar_leo",
            text="いいですね！私も来年また桜の季節に旅行したいです。",
            translation_pt="Que demais! Ano que vem também quero viajar de novo na época das cerejeiras. (Ii desu ne! Watashi mo rainen mata sakura no kisetsu ni ryokō shitai desu.)",
            translation_en="Nice! Next year I also want to travel again during cherry blossom season. (Ii desu ne! Watashi mo rainen mata sakura no kisetsu ni ryokō shitai desu.)",
        ),
        story_dlg(
            sid="jas6_11",
            speaker="Maya",
            avatar="avatar_maya",
            text="お土産を買って、またみんなで会いましょう！楽しい思い出になりましたね。",
            translation_pt="Vamos comprar lembrancinhas e nos encontrar todos de novo! Virou uma ótima memória, não é? (Omiyage o katte, mata minna de aimashō! Tanoshii omoide ni narimashita ne.)",
            translation_en="Let's buy souvenirs and all meet again! It became a wonderful memory, didn't it? (Omiyage o katte, mata minna de aimashō! Tanoshii omoide ni narimashita ne.)",
        ),
        story_nar(
            sid="jas6_12",
            text="夜空の花火の下で、三人の旅は笑顔で続きます。",
            translation_pt="Sob os fogos no céu noturno, a jornada dos três continua com sorrisos. (Yozora no hanabi no shita de, sannin no tabi wa egao de tsuzukimasu.)",
            translation_en="Beneath the night-sky fireworks, the trio's journey continues with smiles. (Yozora no hanabi no shita de, sannin no tabi wa egao de tsuzukimasu.)",
            voice_id=0,
        ),
        story_q(
            sid="jas6_q3",
            question_pt="O que Claire pretende fazer no outono?",
            question_en="What does Claire plan to do in autumn?",
            options=[
                "Ir às águas termais (温泉) de Hakone",
                "Começar um novo emprego em Tóquio",
                "Comprar um yukata em Osaka",
            ],
            correct_index=0,
        ),
        story_match(
            sid="jas6_match",
            pairs=[
                ("夏祭り (natsumatsuri)", "Festival de verão"),
                ("花火 (hanabi)", "Fogos de artifício"),
                ("神社 (jinja)", "Santuário"),
                ("お疲れ様 (otsukaresama)", "Bom trabalho"),
                ("思い出 (omoide)", "Lembrança / Memória"),
            ],
        ),
    ],
)

u6_l1 = lesson(
    lid="ja_u6_l1",
    title_pt="Passado Afirmativo & Negativo",
    title_en="Past Affirmative & Negative",
    icon="clock",
    xp_reward=40,
    vocab_items=[
        vocab(
            word="行きました",
            translation="Foi / Fui",
            phonetic="Ikimashita (いきました)",
            example_sentence="昨日、図書館へ行きました。",
            example_translation="Ontem fui à biblioteca.",
        ),
        vocab(
            word="行きませんでした",
            translation="Não foi / Não fui",
            phonetic="Ikimasen deshita (いきませんでした)",
            example_sentence="日曜日はどこへも行きませんでした。",
            example_translation="No domingo não fui a lugar nenhum.",
        ),
        vocab(
            word="食べました",
            translation="Comeu / Comi",
            phonetic="Tabemashita (たべました)",
            example_sentence="昼にラーメンを食べました。",
            example_translation="Comi ramen no almoço.",
        ),
        vocab(
            word="昨日",
            translation="Ontem",
            phonetic="Kinō (きのう)",
            example_sentence="昨日、友達に会いました。",
            example_translation="Ontem encontrei um amigo.",
        ),
        vocab(
            word="先週",
            translation="Semana passada",
            phonetic="Senshū (せんしゅう)",
            example_sentence="先週、京都を旅行しました。",
            example_translation="Na semana passada viajei por Kyoto.",
        ),
        vocab(
            word="見ませんでした",
            translation="Não viu / Não vi",
            phonetic="Mimasen deshita (みませんでした)",
            example_sentence="昨日はテレビを見ませんでした。",
            example_translation="Ontem não assisti à TV.",
        ),
    ],
    exercises=[
        ex_mc(
            eid="ja6_1_1",
            prompt_pt="Qual é o passado negativo polido de 行きます (ir)?",
            prompt_en="What is the polite past negative of 行きます (to go)?",
            source_text="昨日、学校へ ___。",
            options=[
                choice("行きませんでした", "clock", "ikimasen deshita"),
                choice("行きました", "compass", "ikimashita"),
                choice("行きません", "warning", "ikimasen"),
                choice("行ってください", "hand_raise", "itte kudasai"),
            ],
            correct_answer="行きませんでした",
            explanation_pt="O passado negativo de -ます sempre termina em -ませんでした: 行きませんでした.",
            explanation_en="Polite past negative always replaces -ます with -ませんでした: 行きませんでした.",
        ),
        ex_fb(
            eid="ja6_1_2",
            prompt_pt="Complete contando o que você fez ontem:",
            prompt_en="Complete saying what you ate yesterday:",
            source_text="昨日、すしを ___。",
            audio_text="昨日、すしを食べました。",
            options=[
                choice("食べました", subtext="tabemashita (comi)"),
                choice("食べます", subtext="tabemasu (como)"),
                choice("食べません", subtext="tabemasen (não como)"),
                choice("食べて", subtext="tabete (forma -te)"),
            ],
            correct_answer="食べました",
            explanation_pt="Como a frase tem 昨日 (ontem), o verbo fica no passado: 食べました.",
            explanation_en="Because 昨日 (yesterday) sets the time in the past, use 食べました.",
        ),
        ex_wb(
            eid="ja6_1_3",
            prompt_pt='Monte em japonês: "Na semana passada fui a Kyoto"',
            prompt_en='Build in Japanese: "Last week I went to Kyoto"',
            source_text="Na semana passada fui a Kyoto",
            audio_text="先週、京都へ行きました。",
            word_bank=["先週", "京都", "へ", "行きました", "行きませんでした", "昨日", "で"],
            accepted_answers=[
                "先週京都へ行きました",
                "先週 京都 へ 行きました",
                "せんしゅうきょうとへいきました",
            ],
            hint_pt="先週 (semana passada) + 京都 + へ + 行きました.",
            hint_en="先週 (last week) + 京都 + へ + 行きました.",
        ),
        ex_ls(
            eid="ja6_1_4",
            prompt_pt="Ouça e escolha o que a pessoa NÃO fez ontem:",
            prompt_en="Listen and pick what the speaker did NOT do yesterday:",
            audio_text="昨日は映画を見ませんでした。",
            options=[
                "Ontem não assisti a um filme.",
                "Ontem fui ao cinema com amigos.",
                "Ontem acordei às seis da manhã.",
            ],
            correct_answer="Ontem não assisti a um filme.",
            explanation_pt="見ませんでした (mimasen deshita) é o passado negativo de 見ます (ver/assistir).",
            explanation_en="見ませんでした (mimasen deshita) is the past negative of 見ます (watch).",
        ),
        ex_mp(
            eid="ja6_1_5",
            prompt_pt="Combine as formas no passado com o português:",
            prompt_en="Match the past forms to Portuguese:",
            pairs=[
                ("行きました (ikimashita)", "Foi / Fui"),
                ("行きませんでした (ikimasen deshita)", "Não foi / Não fui"),
                ("食べました (tabemashita)", "Comeu / Comi"),
                ("昨日 (kinō)", "Ontem"),
                ("先週 (senshū)", "Semana passada"),
            ],
        ),
        ex_sp(
            eid="ja6_1_6",
            prompt_pt="Fale sobre ontem em voz alta:",
            prompt_en="Speak about yesterday aloud:",
            source_text="昨日、駅へ行きました",
            audio_text="きのう、えきへいきました",
            phonetic="Kinō, eki e ikimashita",
            accepted_answers=[
                "昨日、駅へ行きました",
                "昨日駅へ行きました",
                "きのう、えきへいきました",
                "きのうえきへいきました",
                "kino eki e ikimashita",
                "kinō eki e ikimashita",
            ],
        ),
        ex_tt(
            eid="ja6_1_7",
            prompt_pt='Escreva em japonês ou romaji: "Ontem não fui"',
            prompt_en='Write in Japanese or romaji: "Yesterday I did not go"',
            source_text="Ontem não fui",
            accepted_answers=[
                "昨日行きませんでした",
                "きのういきませんでした",
                "kinō ikimasen deshita",
                "kino ikimasen deshita",
            ],
            hint_pt="昨日 (kinō) + 行きませんでした (ikimasen deshita).",
            hint_en="昨日 (kinō) + 行きませんでした (ikimasen deshita).",
        ),
    ],
)

u6_l2 = lesson(
    lid="ja_u6_l2",
    title_pt="Estações do Ano & Viagem",
    title_en="Seasons & Travel",
    icon="plant",
    xp_reward=40,
    vocab_items=[
        vocab(
            word="桜",
            translation="Flor de cerejeira (Sakura)",
            phonetic="Sakura (さくら)",
            example_sentence="春に公園で桜を見ます。",
            example_translation="Na primavera vejo cerejeiras no parque.",
        ),
        vocab(
            word="春",
            translation="Primavera",
            phonetic="Haru (はる)",
            example_sentence="日本の春はとてもきれいです。",
            example_translation="A primavera no Japão é muito bonita.",
        ),
        vocab(
            word="夏",
            translation="Verão",
            phonetic="Natsu (なつ)",
            example_sentence="夏は海や祭りへ行きます。",
            example_translation="No verão vamos ao mar e aos festivais.",
        ),
        vocab(
            word="秋",
            translation="Outono",
            phonetic="Aki (あき)",
            example_sentence="秋は涼しくて旅行にいいです。",
            example_translation="O outono é fresco e ótimo para viajar.",
        ),
        vocab(
            word="冬",
            translation="Inverno",
            phonetic="Fuyu (ふゆ)",
            example_sentence="冬に雪を見ました。",
            example_translation="No inverno vi neve.",
        ),
        vocab(
            word="温泉",
            translation="Termas japonesas (Onsen)",
            phonetic="Onsen (おんせん)",
            example_sentence="箱根の温泉に入りました。",
            example_translation="Entrei nas águas termais de Hakone.",
        ),
    ],
    exercises=[
        ex_mc(
            eid="ja6_2_1",
            prompt_pt="Em qual estação as flores de cerejeira (桜 / さくら) florescem no Japão?",
            prompt_en="In which season do cherry blossoms (桜 / さくら) bloom in Japan?",
            source_text="桜 (さくら)",
            audio_text="さくら",
            options=[
                choice("はる (春)", "plant", "haru — primavera"),
                choice("なつ (夏)", "sun", "natsu — verão"),
                choice("あき (秋)", "book", "aki — outono"),
                choice("ふゆ (冬)", "moon", "fuyu — inverno"),
            ],
            correct_answer="はる (春)",
            explanation_pt="As flores de cerejeira (桜 / さくら) marcam a chegada da primavera (春 / はる).",
            explanation_en="Cherry blossoms (桜 / さくら) celebrate the arrival of spring (春 / はる).",
        ),
        ex_fb(
            eid="ja6_2_2",
            prompt_pt="Complete contando sobre a viagem de inverno:",
            prompt_en="Complete the sentence about a winter trip:",
            source_text="冬に日本の ___ に入りました。",
            audio_text="冬に日本の温泉に入りました。",
            options=[
                choice("温泉", subtext="onsen (termas)"),
                choice("地下鉄", subtext="chikatetsu (metrô)"),
                choice("切符", subtext="kippu (bilhete)"),
                choice("会議", subtext="kaigi (reunião)"),
            ],
            correct_answer="温泉",
            explanation_pt="温泉に入る (onsen ni hairu) significa 'entrar/banhar-se em águas termais japonesas'.",
            explanation_en="温泉に入る means 'to soak in a Japanese hot spring (onsen)'.",
        ),
        ex_wb(
            eid="ja6_2_3",
            prompt_pt='Monte em japonês: "Na primavera vi cerejeiras"',
            prompt_en='Build in Japanese: "In spring I saw cherry blossoms"',
            source_text="Na primavera vi cerejeiras",
            audio_text="春に桜を見ました。",
            word_bank=["春", "に", "桜", "を", "見ました", "秋", "温泉", "へ"],
            accepted_answers=[
                "春に桜を見ました",
                "春 に 桜 を 見ました",
                "はるにさくらをみました",
            ],
            hint_pt="Estação (春) + に + 桜を + 見ました.",
            hint_en="Season (春) + に + 桜を + 見ました.",
        ),
        ex_ls(
            eid="ja6_2_4",
            prompt_pt="Ouça e identifique a estação preferida mencionada:",
            prompt_en="Listen and identify the favorite season mentioned:",
            audio_text="私は秋の京都が一番好きです。",
            options=[
                "Eu gosto mais de Kyoto no outono.",
                "Fui a Tóquio no verão passado.",
                "Não gosto de viajar no inverno.",
            ],
            correct_answer="Eu gosto mais de Kyoto no outono.",
            explanation_pt="秋 (あき / aki) é outono; 一番好きです = gosto mais.",
            explanation_en="秋 (aki) means autumn; 一番好きです = like best.",
        ),
        ex_mp(
            eid="ja6_2_5",
            prompt_pt="Combine as estações e atrações do Japão:",
            prompt_en="Match the seasons and Japanese highlights:",
            pairs=[
                ("春 (haru)", "Primavera"),
                ("夏 (natsu)", "Verão"),
                ("秋 (aki)", "Outono"),
                ("冬 (fuyu)", "Inverno"),
                ("温泉 (onsen)", "Águas termais"),
            ],
        ),
        ex_sp(
            eid="ja6_2_6",
            prompt_pt="Pratique falando sobre o onsen no outono:",
            prompt_en="Practice speaking about visiting an onsen in autumn:",
            source_text="秋に温泉へ行きました",
            audio_text="あきにおんせんへいきました",
            phonetic="Aki ni onsen e ikimashita",
            accepted_answers=[
                "秋に温泉へ行きました",
                "あきにおんせんへいきました",
                "aki ni onsen e ikimashita",
            ],
        ),
        ex_lt(
            eid="ja6_2_7",
            prompt_pt="Ouça e digite em japonês ou romaji:",
            prompt_en="Listen and type in Japanese or romaji:",
            audio_text="日本の春はきれいです",
            accepted_answers=[
                "日本の春はきれいです",
                "にほんのはるはきれいです",
                "nihon no haru wa kirei desu",
            ],
            hint_pt="nihon no haru wa kirei desu.",
            hint_en="nihon no haru wa kirei desu.",
        ),
    ],
)

u6_l3 = lesson(
    lid="ja_u6_l3",
    title_pt="Trabalho & Cortesia Formal",
    title_en="Work & Formal Etiquette",
    icon="id_card",
    xp_reward=40,
    vocab_items=[
        vocab(
            word="仕事",
            translation="Trabalho",
            phonetic="Shigoto (しごと)",
            example_sentence="今日の仕事は五時に終わります。",
            example_translation="O trabalho de hoje termina às cinco.",
        ),
        vocab(
            word="会社",
            translation="Empresa",
            phonetic="Kaisha (かいしゃ)",
            example_sentence="朝九時に会社へ来ます。",
            example_translation="Venho para a empresa às nove da manhã.",
        ),
        vocab(
            word="お疲れ様",
            translation="Bom trabalho / Obrigado pelo esforço",
            phonetic="Otsukaresama (おつかれさま)",
            example_sentence="みなさん、お疲れ様でした！",
            example_translation="Pessoal, bom trabalho hoje!",
        ),
        vocab(
            word="会議",
            translation="Reunião",
            phonetic="Kaigi (かいぎ)",
            example_sentence="十時から大事な会議があります。",
            example_translation="Há uma reunião importante a partir das dez.",
        ),
        vocab(
            word="よろしくお願いします",
            translation="Conto com você / Prazer formal",
            phonetic="Yoroshiku onegaishimasu",
            example_sentence="今日から新しい仕事です。よろしくお願いします。",
            example_translation="Hoje começo o novo trabalho. Conto com vocês.",
        ),
        vocab(
            word="失礼します",
            translation="Com licença (formal ao entrar/sair)",
            phonetic="Shitsurei shimasu (しつれいします)",
            example_sentence="お先に失礼します。",
            example_translation="Com licença, vou indo primeiro (ao sair do trabalho).",
        ),
    ],
    exercises=[
        ex_dl(
            eid="ja6_3_1",
            prompt_pt="Seu colega está saindo do escritório após o expediente. O que você responde?",
            prompt_en="Your coworker is leaving the office after work. How do you reply?",
            speaker_name="Tom",
            speaker_voice_id=7,
            source_text="お先に失礼します。",
            audio_text="お先に失礼します。",
            reply_prefix="Você:",
            options=[
                choice("お疲れ様でした！", subtext="Otsukaresama deshita!"),
                choice("いただきます！", subtext="Itadakimasu!"),
                choice("自由席を二枚ください。", subtext="Jiyūseki o nimai kudasai."),
            ],
            correct_answer="お疲れ様でした！",
            explanation_pt="Quando alguém diz 'お先に失礼します' ao sair primeiro, responde-se 'お疲れ様でした！' (Obrigado pelo trabalho!).",
            explanation_en="When a colleague says 'お先に失礼します' when leaving, reply 'お疲れ様でした！'.",
        ),
        ex_mc(
            eid="ja6_3_2",
            prompt_pt="Qual palavra significa \"trabalho / emprego\" em japonês?",
            prompt_en="Which word means \"work / job\" in Japanese?",
            source_text="Trabalho",
            options=[
                choice("しごと (仕事)", "id_card", "shigoto"),
                choice("かいしゃ (会社)", "hotel", "kaisha"),
                choice("かいぎ (会議)", "chat", "kaigi"),
                choice("りょこう (旅行)", "plane", "ryokō"),
            ],
            correct_answer="しごと (仕事)",
            explanation_pt="仕事 (しごと / shigoto) é trabalho; 会社 (かいしゃ) é empresa; 会議 (かいぎ) é reunião.",
            explanation_en="仕事 (shigoto) means work; 会社 (kaisha) means company; 会議 (kaigi) means meeting.",
        ),
        ex_fb(
            eid="ja6_3_3",
            prompt_pt="Complete a frase ao entrar na sala de reunião:",
            prompt_en="Complete the polite phrase when entering a meeting room:",
            source_text="___、会議は三時からですね。",
            audio_text="失礼します、会議は三時からですね。",
            options=[
                choice("失礼します", subtext="Shitsurei shimasu (com licença)"),
                choice("おやすみなさい", subtext="Oyasuminasai (boa noite)"),
                choice("おいしいです", subtext="Oishii desu (delicioso)"),
                choice("まっすぐ", subtext="Massugu (reto)"),
            ],
            correct_answer="失礼します",
            explanation_pt="失礼します (しつれいします) usa-se com respeito ao entrar ou sair de uma sala no trabalho.",
            explanation_en="失礼します (shitsurei shimasu) is used politely when entering or leaving a room at work.",
        ),
        ex_wb(
            eid="ja6_3_4",
            prompt_pt='Monte em japonês: "Hoje tenho reunião na empresa"',
            prompt_en='Build in Japanese: "Today I have a meeting at the company"',
            source_text="Hoje tenho reunião na empresa",
            audio_text="今日、会社で会議があります。",
            word_bank=["今日", "会社", "で", "会議", "が", "あります", "仕事", "を", "へ"],
            accepted_answers=[
                "今日会社で会議があります",
                "今日 会社 で 会議 が あります",
                "きょうかいしゃでかいぎがあります",
            ],
            hint_pt="Local do evento usa で (会社で); existência usa が あります.",
            hint_en="Event location takes で (会社で); existence takes が あります.",
        ),
        ex_ls(
            eid="ja6_3_5",
            prompt_pt="Ouça a saudação no escritório e marque o significado:",
            prompt_en="Listen to the office greeting and pick the meaning:",
            audio_text="これからもよろしくお願いします。",
            options=[
                "Conto com sua colaboração daqui para frente.",
                "O trem-bala parte da plataforma oito.",
                "Vou dormir cedo todas as noites.",
            ],
            correct_answer="Conto com sua colaboração daqui para frente.",
            explanation_pt="よろしくお願いします expressa cooperação e respeito em contextos profissionais.",
            explanation_en="よろしくお願いします expresses goodwill and cooperation in formal/work settings.",
        ),
        ex_mp(
            eid="ja6_3_6",
            prompt_pt="Combine o vocabulário de trabalho e cortesia:",
            prompt_en="Match the work and etiquette terms:",
            pairs=[
                ("仕事 (shigoto)", "Trabalho"),
                ("会社 (kaisha)", "Empresa"),
                ("会議 (kaigi)", "Reunião"),
                ("お疲れ様 (otsukaresama)", "Bom trabalho"),
                ("失礼します (shitsurei shimasu)", "Com licença (formal)"),
            ],
        ),
        ex_sp(
            eid="ja6_3_7",
            prompt_pt="Agradeça a um colega pelo trabalho em voz alta:",
            prompt_en="Thank a coworker for their hard work aloud:",
            source_text="お疲れ様でした",
            audio_text="おつかれさまでした",
            phonetic="Otsukaresama deshita",
            accepted_answers=[
                "お疲れ様でした",
                "おつかれさまでした",
                "otsukaresama deshita",
            ],
        ),
    ],
)

u6_l4 = lesson(
    lid="ja_u6_l4",
    title_pt="Intenções e Planos",
    title_en="Intentions & Plans",
    icon="plane",
    xp_reward=40,
    vocab_items=[
        vocab(
            word="行きたいです",
            translation="Quero ir",
            phonetic="Ikitai desu (いきたいです)",
            example_sentence="いつか北海道へ行きたいです。",
            example_translation="Algum dia quero ir para Hokkaido.",
        ),
        vocab(
            word="食べたいです",
            translation="Quero comer",
            phonetic="Tabetai desu (たべたいです)",
            example_sentence="本場のすしを食べたいです。",
            example_translation="Quero comer sushi autêntico.",
        ),
        vocab(
            word="つもりです",
            translation="Pretendo / Tenho intenção de",
            phonetic="Tsumori desu",
            example_sentence="来年、日本語を勉強するつもりです。",
            example_translation="Ano que vem pretendo estudar japonês.",
        ),
        vocab(
            word="来年",
            translation="Ano que vem",
            phonetic="Rainen (らいねん)",
            example_sentence="来年、日本へ旅行します。",
            example_translation="No ano que vem viajo para o Japão.",
        ),
        vocab(
            word="旅行",
            translation="Viagem",
            phonetic="Ryokō (りょこう)",
            example_sentence="秋の旅行が楽しみです。",
            example_translation="Estou animado com a viagem de outono.",
        ),
        vocab(
            word="日本",
            translation="Japão",
            phonetic="Nihon (にほん)",
            example_sentence="日本文化が大好きです。",
            example_translation="Eu adoro a cultura japonesa.",
        ),
    ],
    exercises=[
        ex_mc(
            eid="ja6_4_1",
            prompt_pt="Qual estrutura expressa um plano já decidido (\"Pretendo fazer...\")?",
            prompt_en="Which structure expresses a decided plan (\"I intend to...\")?",
            source_text="来年、日本へ行く ___。",
            options=[
                choice("つもりです", "plane", "tsumori desu"),
                choice("ました", "clock", "mashita"),
                choice("ください", "hand_raise", "kudasai"),
                choice("ませんでした", "warning", "masen deshita"),
            ],
            correct_answer="つもりです",
            explanation_pt="Verbo na forma de dicionário + つもりです expressa plano ou intenção firme: 行くつもりです (pretendo ir).",
            explanation_en="Plain dictionary verb + つもりです expresses a concrete intention or plan.",
        ),
        ex_fb(
            eid="ja6_4_2",
            prompt_pt="Complete dizendo o que você quer comer:",
            prompt_en="Complete saying what you want to eat:",
            source_text="日本のラーメンを ___ です。",
            audio_text="日本のラーメンを食べたいです。",
            options=[
                choice("食べたい", subtext="tabetai (quero comer)"),
                choice("食べます", subtext="tabemasu (como)"),
                choice("食べました", subtext="tabemashita (comi)"),
                choice("食べて", subtext="tabete (forma -te)"),
            ],
            correct_answer="食べたい",
            explanation_pt="A raiz do verbo + たいです expressa desejo: 食べたいです (quero comer).",
            explanation_en="Verb stem + たいです expresses desire: 食べたいです (I want to eat).",
        ),
        ex_wb(
            eid="ja6_4_3",
            prompt_pt='Monte em japonês: "No ano que vem quero ir ao Japão"',
            prompt_en='Build in Japanese: "Next year I want to go to Japan"',
            source_text="No ano que vem quero ir ao Japão",
            audio_text="来年、日本へ行きたいです。",
            word_bank=["来年", "日本", "へ", "行きたいです", "行きました", "昨日", "つもりです"],
            accepted_answers=[
                "来年日本へ行きたいです",
                "来年 日本 へ 行きたいです",
                "らいねんにほんへいきたいです",
            ],
            hint_pt="来年 (ano que vem) + 日本 + へ + 行きたいです.",
            hint_en="来年 (next year) + 日本 + へ + 行きたいです.",
        ),
        ex_ls(
            eid="ja6_4_4",
            prompt_pt="Ouça o plano de viagem e escolha a tradução certa:",
            prompt_en="Listen to the travel plan and select the right meaning:",
            audio_text="秋に京都へ旅行するつもりです。",
            options=[
                "Pretendo viajar para Kyoto no outono.",
                "Fui para Kyoto na primavera passada.",
                "Não quero sair do hotel hoje.",
            ],
            correct_answer="Pretendo viajar para Kyoto no outono.",
            explanation_pt="旅行するつもりです significa 'pretendo viajar'.",
            explanation_en="旅行するつもりです means 'I intend to travel'.",
        ),
        ex_mp(
            eid="ja6_4_5",
            prompt_pt="Combine planos e desejos ao português:",
            prompt_en="Match the plans and desires to Portuguese:",
            pairs=[
                ("行きたいです (ikitai desu)", "Quero ir"),
                ("食べたいです (tabetai desu)", "Quero comer"),
                ("つもりです (tsumori desu)", "Pretendo"),
                ("来年 (rainen)", "Ano que vem"),
                ("旅行 (ryokō)", "Viagem"),
            ],
        ),
        ex_sp(
            eid="ja6_4_6",
            prompt_pt="Diga em voz alta que pretende ir ao Japão:",
            prompt_en="Say aloud that you intend to go to Japan:",
            source_text="日本へ行くつもりです",
            audio_text="にほんへいくつもりです",
            phonetic="Nihon e iku tsumori desu",
            accepted_answers=[
                "日本へ行くつもりです",
                "にほんへいくつもりです",
                "nihon e iku tsumori desu",
            ],
        ),
        ex_tt(
            eid="ja6_4_7",
            prompt_pt='Escreva em japonês ou romaji: "Quero comer sushi"',
            prompt_en='Write in Japanese or romaji: "I want to eat sushi"',
            source_text="Quero comer sushi",
            accepted_answers=[
                "すしを食べたいです",
                "すしが食べたいです",
                "寿司を食べたいです",
                "sushi o tabetai desu",
                "sushi ga tabetai desu",
            ],
            hint_pt="すし (sushi) + を/が + 食べたいです (tabetai desu).",
            hint_en="すし (sushi) + を/が + 食べたいです (tabetai desu).",
        ),
    ],
)

u6_l5 = lesson(
    lid="ja_u6_l5",
    title_pt="Desafio Final JLPT N5–N4",
    title_en="JLPT N5–N4 Final Challenge",
    kind="review",
    icon="tier_legend",
    xp_reward=50,
    vocab_items=[
        vocab(
            word="夏祭り",
            translation="Festival de verão",
            phonetic="Natsumatsuri (なつまつり)",
            example_sentence="夏祭りで花火を見ました。",
            example_translation="Vi fogos de artifício no festival de verão.",
        ),
        vocab(
            word="花火",
            translation="Fogos de artifício",
            phonetic="Hanabi (はなび)",
            example_sentence="八時から花火が始まります。",
            example_translation="Os fogos começam às oito.",
        ),
        vocab(
            word="浴衣",
            translation="Yukata (quimono leve de verão)",
            phonetic="Yukata (ゆかた)",
            example_sentence="夏祭りに浴衣を着て行きます。",
            example_translation="Vou ao festival de verão vestindo yukata.",
        ),
        vocab(
            word="神社",
            translation="Santuário xintoísta",
            phonetic="Jinja (じんじゃ)",
            example_sentence="静かな神社でお参りしました。",
            example_translation="Fiz uma prece em um santuário tranquilo.",
        ),
        vocab(
            word="お土産",
            translation="Lembrancinha / Souvenir",
            phonetic="Omiyage (おみやげ)",
            example_sentence="家族にお土産を買いたいです。",
            example_translation="Quero comprar lembrancinhas para minha família.",
        ),
        vocab(
            word="思い出",
            translation="Lembrança / Memória",
            phonetic="Omoide (おもいで)",
            example_sentence="楽しい思い出ができました。",
            example_translation="Criamos lembranças felizes.",
        ),
    ],
    exercises=[
        ex_mc(
            eid="ja6_5_1",
            prompt_pt="Qual frase combina corretamente passado, lugar e transporte?",
            prompt_en="Which sentence correctly combines past tense, destination, and transport?",
            source_text="Ontem fui ao santuário de trem.",
            options=[
                choice("昨日、電車で神社へ行きました。", "torii", "Kinō, densha de jinja e ikimashita."),
                choice("昨日、電車を神社で行きます。", "warning", "Partículas incorretas"),
                choice("明日、電車で神社へ行きませんでした。", "warning", "Tempo incompatível"),
                choice("昨日、電車が神社に食べたいです。", "warning", "Verbo incompatível"),
            ],
            correct_answer="昨日、電車で神社へ行きました。",
            explanation_pt="電車で (meio de transporte) + 神社へ (destino) + 行きました (passado de ir).",
            explanation_en="電車で (by train) + 神社へ (toward the shrine) + 行きました (went).",
        ),
        ex_fb(
            eid="ja6_5_2",
            prompt_pt="Complete o relato do festival de verão:",
            prompt_en="Complete the summer festival story:",
            source_text="夏祭りで大きな ___ を見ました。",
            audio_text="夏祭りで大きな花火を見ました。",
            options=[
                choice("花火", subtext="hanabi (fogos de artifício)"),
                choice("会議", subtext="kaigi (reunião)"),
                choice("パスポート", subtext="pasupōto (passaporte)"),
                choice("片道", subtext="katamichi (só ida)"),
            ],
            correct_answer="花火",
            explanation_pt="No verão japonês, as pessoas vão ao 夏祭り (festival de verão) para assistir ao 花火 (fogos).",
            explanation_en="In Japanese summer, people attend 夏祭り (summer festivals) to watch 花火 (fireworks).",
        ),
        ex_wb(
            eid="ja6_5_3",
            prompt_pt='Monte em japonês: "Quero comprar lembrancinhas no Japão"',
            prompt_en='Build in Japanese: "I want to buy souvenirs in Japan"',
            source_text="Quero comprar lembrancinhas no Japão",
            audio_text="日本でお土産を買いたいです。",
            word_bank=["日本", "で", "お土産", "を", "買いたいです", "へ", "行きました", "仕事"],
            accepted_answers=[
                "日本でお土産を買いたいです",
                "日本 で お土産 を 買いたいです",
                "にほんでおみやげをかいたいです",
            ],
            hint_pt="日本 + で (local) + お土産 + を + 買いたいです (quero comprar).",
            hint_en="日本 + で (place) + お土産 + を + 買いたいです (want to buy).",
        ),
        ex_ls(
            eid="ja6_5_4",
            prompt_pt="Ouça a conversa final e marque o plano certo:",
            prompt_en="Listen to the closing plan and pick the matching meaning:",
            audio_text="来年の春に、いっしょに桜を見に行きませんか。",
            options=[
                "Na primavera do ano que vem, vamos ver as cerejeiras juntos?",
                "Na semana passada fomos ao escritório de metrô.",
                "Por favor, vire à esquerda perto do hotel.",
            ],
            correct_answer="Na primavera do ano que vem, vamos ver as cerejeiras juntos?",
            explanation_pt="来年の春に (na primavera do ano que vem) + いっしょに桜を見に行きませんか (convite para ver cerejeiras).",
            explanation_en="来年の春に (next spring) + いっしょに桜を見に行きませんか (invitation to see cherry blossoms).",
        ),
        ex_mp(
            eid="ja6_5_5",
            prompt_pt="Desafio Final — associe os termos culturais:",
            prompt_en="Final Challenge — match the cultural vocabulary:",
            pairs=[
                ("夏祭り (natsumatsuri)", "Festival de verão"),
                ("花火 (hanabi)", "Fogos de artifício"),
                ("浴衣 (yukata)", "Yukata de verão"),
                ("お土産 (omiyage)", "Lembrancinha"),
                ("思い出 (omoide)", "Memória / Recordação"),
            ],
        ),
        ex_dl(
            eid="ja6_5_6",
            prompt_pt="Maya pergunta pelos seus planos no Japão. Responda com naturalidade:",
            prompt_en="Maya asks about your Japan plans. Reply naturally:",
            speaker_name="Maya",
            speaker_voice_id=1,
            source_text="日本の旅行で何をするつもりですか。",
            audio_text="日本の旅行で何をするつもりですか。",
            reply_prefix="Você:",
            options=[
                choice("温泉に入って、お土産を買うつもりです。", subtext="Onsen ni haitte, omiyage o kau tsumori desu."),
                choice("昨日は新幹線に乗りませんでした。", subtext="Kinō wa Shinkansen ni norimasen deshita."),
                choice("すみません、出口は左ですか。", subtext="Sumimasen, deguchi wa hidari desu ka."),
            ],
            correct_answer="温泉に入って、お土産を買うつもりです。",
            explanation_pt="Usar 〜つもりです responde diretamente sobre intenções futuras na viagem.",
            explanation_en="Using 〜つもりです directly answers the question about future travel plans.",
        ),
        ex_sp(
            eid="ja6_5_7",
            prompt_pt="Pratique a frase de despedida e gratidão em voz alta:",
            prompt_en="Speak the closing phrase aloud:",
            source_text="楽しい思い出になりました",
            audio_text="たのしいおもいでになりました",
            phonetic="Tanoshii omoide ni narimashita",
            accepted_answers=[
                "楽しい思い出になりました",
                "たのしいおもいでになりました",
                "tanoshii omoide ni narimashita",
            ],
        ),
        ex_lt(
            eid="ja6_5_8",
            prompt_pt="Ouça e digite a frase final em japonês ou romaji:",
            prompt_en="Listen and type the final sentence in Japanese or romaji:",
            audio_text="また日本へ来たいです",
            accepted_answers=[
                "また日本へ来たいです",
                "またにほんへきたいです",
                "mata nihon e kitai desu",
            ],
            hint_pt="mata (また) + nihon e (日本へ) + kitai desu (来たいです).",
            hint_en="mata (また) + nihon e (日本へ) + kitai desu (来たいです).",
        ),
    ],
)

u6 = unit(
    uid="ja_u6",
    number=6,
    section=SECTION_2,
    section_title_pt=SECTION_2_TITLE_PT,
    section_title_en=SECTION_2_TITLE_EN,
    cefr=CEFR_N4,
    title_pt="Passado, Planos & Cultura Japonesa",
    title_en="Past Tense, Plans & Japanese Culture",
    subtitle_pt=(
        "Passado em -ました/-ませんでした, estações e onsen, cortesia no trabalho e planos com -たい / つもり."
    ),
    subtitle_en=(
        "Past tense -ました/-ませんでした, seasons and onsen, work etiquette, and -たい / つもり plans."
    ),
    theme_color="#9333EA",
    chest_id="ja_u6_chest",
    guidebook=u6_guidebook,
    story=u6_story,
    lessons=[u6_l1, u6_l2, u6_l3, u6_l4, u6_l5],
)

UNITS = [u4, u5, u6]
