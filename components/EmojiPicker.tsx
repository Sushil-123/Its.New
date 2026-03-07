import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Modal, Pressable } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SKIN_TONES = ['', '🏻', '🏼', '🏽', '🏾', '🏿'];
const GENDER_VARIANTS = { neutral: '', male: '‍♂️', female: '‍♀️' };
const EMOJIS_WITH_TONES = ['👋','🤚','✋','👌','✌','👍','👎','✊','👊','👏','🙌','👐','🙏','💪','👶','🧒','👦','👧','🧑','👨','👩','🧓','👴','👵','🙍','🙎','🙅','🙆','💁','🙋','🙇','🤦','🤷','👮','💂','👷','🤴','👸','👳','🤵','👰','🤰','🤱','👼','🎅','🤶','🦸','🦹','🧙','🧚','🧛','🧜','🧝','🧞','🧟','💆','💇','🚶','🧍','🧎','🏃','💃','🕺','👯','🧖','🧗','🏇','🏄','🚣','🏊','🏋','🚴','🚵','🤸','🤼','🤽','🤾','🤹','🧘','🛀','🛌','🤚','🤞','🤟','🤘','🤙','👈','👉','👆','👇','☝','🤛','🤜','🤲','✍','💅','🤳','👂','👃'];
const EMOJIS_WITH_GENDER = ['🙍','🙎','🙅','🙆','💁','🙋','🙇','🤦','🤷','👮','💂','👷','👳','🤵','🦸','🦹','🧙','🧚','🧛','🧜','🧝','🧞','🧟','💆','💇','🚶','🧍','🧎','🏃','🧖','🧗','🏄','🚣','🏊','🏋','🚴','🚵','🤸','🤼','🤽','🤾','🤹'];

const getBaseEmoji = (emoji: string) => {
  return emoji.replace(/\uD83C[\uDFFB-\uDFFF]/g, '').replace(/\uFE0F/g, '').replace(/[\u2640\u2642\u2695]/g, '');
};

const CATEGORY_ICONS: { [key: string]: string } = {
  'Recent': '🕒',
  'Hearts': '❤️',
  'Smileys And Emotions': '😀',
  'People': '👋',
  'Animals and Nature': '🐶',
  'Food and Drink': '🍕',
  'Travel and Places': '✈️',
  'Activities and Events': '⚽',
  'Objects': '💡',
  'Symbols': '🔣',
  'Flags': '🏁'
};

const EMOJI_DATA = {
  'Recent': [],
  'Hearts': ['❤️','🧡','💛','💚','💙','💜','🖤','🤍','🤎','💔','❤️‍🔥','❤️‍🩹','❣️','💕','💞','💓','💗','💖','💘','💝','💟','♥️','💌'],
  'Smileys And Emotions': ['😀','😃','😄','😁','😅','😂','🤣','😊','😇','🙂','😉','😍','🥰','😘','😋','😎','🤩','🥳','😏','😒','😞','😔','😟','😕','😣','😖','😫','😩','🥺','😢','😭','😤','😠','😡','🤬','😱','😨','😰','😥','🤗','🤔','🤭','🤫','😶','😐','😑','😬','🙄','😯','😦','😧','😮','😲','🥱','😴','😪','😵','🤐','🥴','🤢','🤮','🤧','😷','🤒','🤕','💯','💢','💥','💫','💦','💨'],
  'People': ['👋','🤚','✋','👌','✌️','🤞','🤟','🤘','🤙','👈','👉','👆','👇','☝️','👍','👎','✊','👊','🤛','🤜','👏','🙌','👐','🤲','🙏','✍️','💅','🤳','💪','👂','👃','👀','👅','👄','👶','🧒','👦','👧','🧑','🧓','🙍','🙎','🙅','🙆','💁','🙋','🙇','🤦','🤷','👮','💂','👷','🤴','👸','👳','🤵','👰','🤰','🤱','👼','🎅','🤶','🦸','🦹','🧙','🧚','🧛','🧜','🧝','🧞','🧟','💆','💇','🚶','🧍','🧎','🏃','💃','🕺','👯','🧖','🧗','🏇','🏄','🚣','🏊','🏋️','🚴','🚵','🤸','🤼','🤽','🤾','🤹','🧘','🛀','🛌','👫','👬','👭','💏','💑','👪'],
  'Animals and Nature': ['🐶','🐱','🐭','🐹','🐰','🦊','🐻','🐼','🐨','🐯','🦁','🐮','🐷','🐸','🐵','🙈','🙉','🙊','🐒','🐔','🐧','🐦','🐤','🐣','🐥','🦆','🦅','🦉','🦇','🐺','🐗','🐴','🦄','🐝','🐛','🦋','🐌','🐞','🐜','🦟','🦗','🕷️','🦂','🐢','🐍','🦎','🦖','🦕','🐙','🦑','🦐','🦞','🦀','🐡','🐠','🐟','🐬','🐳','🐋','🦈','🐊','🐅','🐆','🦓','🦍','🦧','🐘','🦛','🦏','🐪','🐫','🦒','🦘','🐃','🐂','🐄','🐎','🐖','🐏','🐑','🐐','🦌','🐕','🐩','🐈','🐓','🦃','🦚','🦜','🦢','🦩','🕊️','🐇','🦝','🦨','🦡','🦦','🦥','🐁','🐀','🐿️','🦔','🐾','🐉','🐲','🌵','🎄','🌲','🌳','🌴','🌱','🌿','☘️','🍀','🎍','🎋','🍃','🍂','🍁','🍄','🐚','🌾','💐','🌷','🌹','🥀','🌺','🌸','🌼','🌻','🌞','🌝','🌛','🌜','🌚','🌕','🌖','🌗','🌘','🌑','🌒','🌓','🌔','🌙','🌎','🌍','🌏','💫','⭐','🌟','✨','⚡','☄️','💥','🔥','🌪️','🌈','☀️','🌤️','⛅','🌥️','☁️','🌦️','🌧️','⛈️','🌩️','🌨️','❄️','☃️','⛄','🌬️','💨','💧','💦','☔','☂️','🌊','🌫️'],
  'Food and Drink': ['🍇','🍈','🍉','🍊','🍋','🍌','🍍','🥭','🍎','🍏','🍐','🍑','🍒','🍓','🫐','🥝','🍅','🫒','🥥','🥑','🍆','🥔','🥕','🌽','🌶️','🫑','🥒','🥬','🥦','🧄','🧅','🍄','🥜','🌰','🍞','🥐','🥖','🫓','🥨','🥯','🥞','🧇','🧀','🍖','🍗','🥩','🥓','🍔','🍟','🍕','🌭','🥪','🌮','🌯','🫔','🥙','🧆','🥚','🍳','🥘','🍲','🫕','🥣','🥗','🍿','🧈','🧂','🥫','🍱','🍘','🍙','🍚','🍛','🍜','🍝','🍠','🍢','🍣','🍤','🍥','🥮','🍡','🥟','🥠','🥡','🦀','🦞','🦐','🦑','🦪','🍦','🍧','🍨','🍩','🍪','🎂','🍰','🧁','🥧','🍫','🍬','🍭','🍮','🍯','🍼','🥛','☕','🫖','🍵','🍶','🍾','🍷','🍸','🍹','🍺','🍻','🥂','🥃','🥤','🧋','🧃','🧉','🧊','🥢','🍽️','🍴','🥄','🔪'],
  'Travel and Places': ['🌍','🌎','🌏','🌐','🗺️','🗾','🧭','🏔️','⛰️','🌋','🗻','🏕️','🏖️','🏜️','🏝️','🏞️','🏟️','🏛️','🏗️','🧱','🛖','🏘️','🏚️','🏠','🏡','🏢','🏣','🏤','🏥','🏦','🏨','🏩','🏪','🏫','🏬','🏭','🏯','🏰','💒','🗼','🗽','⛪','🕌','🛕','🕍','⛩️','🕋','⛲','⛺','🌁','🌃','🏙️','🌄','🌅','🌆','🌇','🌉','♨️','🎠','🎡','🎢','💈','🎪','🚂','🚃','🚄','🚅','🚆','🚇','🚈','🚉','🚊','🚝','🚞','🚋','🚌','🚍','🚎','🚐','🚑','🚒','🚓','🚔','🚕','🚖','🚗','🚘','🚙','🛻','🚚','🚛','🚜','🏎️','🏍️','🛵','🦽','🦼','🛺','🚲','🛴','🛹','🚏','🛣️','🛤️','⛽','🚨','🚥','🚦','🛑','🚧','⚓','⛵','🛶','🚤','🛳️','⛴️','🛥️','🚢','✈️','🛩️','🛫','🛬','🪂','💺','🚁','🚟','🚠','🚡','🛰️','🚀','🛸'],
  'Activities and Events': ['🎃','🎄','🎆','🎇','🧨','✨','🎈','🎉','🎊','🎋','🎍','🎎','🎏','🎐','🎑','🧧','🎀','🎁','🎗️','🎟️','🎫','🎖️','🏆','🏅','🥇','🥈','🥉','⚽','⚾','🥎','🏀','🏐','🏈','🏉','🎾','🥏','🎳','🏏','🏑','🏒','🥍','🏓','🏸','🥊','🥋','🥅','⛳','⛸️','🎣','🤿','🎽','🎿','🛷','🥌','🎯','🪀','🪁','🎱','🔮','🪄','🧿','🎮','🕹️','🎰','🎲','🧩','🧸','🪅','🪆','♠️','♥️','♦️','♣️','♟️','🃏','🀄','🎴','🎭','🖼️','🎨','🧵','🪡','🧶','🪢'],
  'Objects': ['👓','🕶️','🥽','🥼','🦺','👔','👕','👖','🧣','🧤','🧥','🧦','👗','👘','🥻','🩱','🩲','🩳','👙','👚','👛','👜','👝','🛍️','🎒','🩴','👞','👟','🥾','🥿','👠','👡','🩰','👢','👑','👒','🎩','🎓','🧢','⛑️','📿','💄','💍','💎','🔇','🔈','🔉','🔊','📢','📣','📯','🔔','🔕','🎼','🎵','🎶','🎙️','🎚️','🎛️','🎤','🎧','📻','🎷','🪗','🎸','🎹','🎺','🎻','🪕','🥁','🪘','📱','📲','☎️','📞','📟','📠','🔋','🔌','💻','🖥️','🖨️','⌨️','🖱️','🖲️','💽','💾','💿','📀','🧮','🎥','🎞️','📽️','🎬','📺','📷','📸','📹','📼','🔍','🔎','🕯️','💡','🔦','🏮','🪔','📔','📕','📖','📗','📘','📙','📚','📓','📒','📃','📜','📄','📰','🗞️','📑','🔖','🏷️','💰','🪙','💴','💵','💶','💷','💸','💳','🧾','💹','✉️','📧','📨','📩','📤','📥','📦','📫','📪','📬','📭','📮','🗳️','✏️','✒️','🖋️','🖊️','🖌️','🖍️','📝','💼','📁','📂','🗂️','📅','📆','🗒️','🗓️','📇','📈','📉','📊','📋','📌','📍','📎','🖇️','📏','📐','✂️','🗃️','🗄️','🗑️','🔒','🔓','🔏','🔐','🔑','🗝️','🔨','🪓','⛏️','⚒️','🛠️','🗡️','⚔️','🔫','🪃','🏹','🛡️','🪚','🔧','🪛','🔩','⚙️','🗜️','⚖️','🦯','🔗','⛓️','🪝','🧰','🧲','🪜','⚗️','🧪','🧫','🧬','🔬','🔭','📡','💉','🩸','💊','🩹','🩺','🚪','🛗','🪞','🪟','🛏️','🛋️','🪑','🚽','🪠','🚿','🛁','🪤','🪒','🧴','🧷','🧹','🧺','🧻','🪣','🧼','🪥','🧽','🧯','🛒','🚬','⚰️','🪦','⚱️','🗿','🪧'],
  'Symbols': ['🏧','🚮','🚰','♿','🚹','🚺','🚻','🚼','🚾','🛂','🛃','🛄','🛅','⚠️','🚸','⛔','🚫','🚳','🚭','🚯','🚱','🚷','📵','🔞','☢️','☣️','⬆️','↗️','➡️','↘️','⬇️','↙️','⬅️','↖️','↕️','↔️','↩️','↪️','⤴️','⤵️','🔃','🔄','🔙','🔚','🔛','🔜','🔝','🛐','⚛️','🕉️','✡️','☸️','☯️','✝️','☦️','☪️','☮️','🕎','🔯','♈','♉','♊','♋','♌','♍','♎','♏','♐','♑','♒','♓','⛎','🔀','🔁','🔂','▶️','⏩','⏭️','⏯️','◀️','⏪','⏮️','🔼','⏫','🔽','⏬','⏸️','⏹️','⏺️','⏏️','🎦','🔅','🔆','📶','📳','📴','♀️','♂️','⚧️','✖️','➕','➖','➗','♾️','‼️','⁉️','❓','❔','❕','❗','〰️','💱','💲','⚕️','♻️','⚜️','🔱','📛','🔰','⭕','✅','☑️','✔️','❌','❎','➰','➿','〽️','✳️','✴️','❇️','©️','®️','™️','#️⃣','*️⃣','0️⃣','1️⃣','2️⃣','3️⃣','4️⃣','5️⃣','6️⃣','7️⃣','8️⃣','9️⃣','🔟','🔠','🔡','🔢','🔣','🔤','🅰️','🆎','🅱️','🆑','🆒','🆓','ℹ️','🆔','Ⓜ️','🆕','🆖','🅾️','🆗','🅿️','🆘','🆙','🆚','🈁','🈂️','🈷️','🈶','🈯','🉐','🈹','🈚','🈲','🉑','🈸','🈴','🈳','㊗️','㊙️','🈺','🈵','🔴','🟠','🟡','🟢','🔵','🟣','🟤','⚫','⚪','🟥','🟧','🟨','🟩','🟦','🟪','🟫','⬛','⬜','◼️','◻️','◾','◽','▪️','▫️','🔶','🔷','🔸','🔹','🔺','🔻','💠','🔘','🔳','🔲'],
  'Flags': ['🏁','🚩','🎌','🏴','🏳️','🏳️🌈','🏳️⚧️','🏴☠️','🇦🇨','🇦🇩','🇦🇪','🇦🇫','🇦🇬','🇦🇮','🇦🇱','🇦🇲','🇦🇴','🇦🇶','🇦🇷','🇦🇸','🇦🇹','🇦🇺','🇦🇼','🇦🇽','🇦🇿','🇧🇦','🇧🇧','🇧🇩','🇧🇪','🇧🇫','🇧🇬','🇧🇭','🇧🇮','🇧🇯','🇧🇱','🇧🇲','🇧🇳','🇧🇴','🇧🇶','🇧🇷','🇧🇸','🇧🇹','🇧🇻','🇧🇼','🇧🇾','🇧🇿','🇨🇦','🇨🇨','🇨🇩','🇨🇫','🇨🇬','🇨🇭','🇨🇮','🇨🇰','🇨🇱','🇨🇲','🇨🇳','🇨🇴','🇨🇵','🇨🇷','🇨🇺','🇨🇻','🇨🇼','🇨🇽','🇨🇾','🇨🇿','🇩🇪','🇩🇬','🇩🇯','🇩🇰','🇩🇲','🇩🇴','🇩🇿','🇪🇦','🇪🇨','🇪🇪','🇪🇬','🇪🇭','🇪🇷','🇪🇸','🇪🇹','🇪🇺','🇫🇮','🇫🇯','🇫🇰','🇫🇲','🇫🇴','🇫🇷','🇬🇦','🇬🇧','🇬🇩','🇬🇪','🇬🇫','🇬🇬','🇬🇭','🇬🇮','🇬🇱','🇬🇲','🇬🇳','🇬🇵','🇬🇶','🇬🇷','🇬🇸','🇬🇹','🇬🇺','🇬🇼','🇬🇾','🇭🇰','🇭🇲','🇭🇳','🇭🇷','🇭🇹','🇭🇺','🇮🇨','🇮🇩','🇮🇪','🇮🇱','🇮🇲','🇮🇳','🇮🇴','🇮🇶','🇮🇷','🇮🇸','🇮🇹','🇯🇪','🇯🇲','🇯🇴','🇯🇵','🇰🇪','🇰🇬','🇰🇭','🇰🇮','🇰🇲','🇰🇳','🇰🇵','🇰🇷','🇰🇼','🇰🇾','🇰🇿','🇱🇦','🇱🇧','🇱🇨','🇱🇮','🇱🇰','🇱🇷','🇱🇸','🇱🇹','🇱🇺','🇱🇻','🇱🇾','🇲🇦','🇲🇨','🇲🇩','🇲🇪','🇲🇫','🇲🇬','🇲🇭','🇲🇰','🇲🇱','🇲🇲','🇲🇳','🇲🇴','🇲🇵','🇲🇶','🇲🇷','🇲🇸','🇲🇹','🇲🇺','🇲🇻','🇲🇼','🇲🇽','🇲🇾','🇲🇿','🇳🇦','🇳🇨','🇳🇪','🇳🇫','🇳🇬','🇳🇮','🇳🇱','🇳🇴','🇳🇵','🇳🇷','🇳🇺','🇳🇿','🇴🇲','🇵🇦','🇵🇪','🇵🇫','🇵🇬','🇵🇭','🇵🇰','🇵🇱','🇵🇲','🇵🇳','🇵🇷','🇵🇸','🇵🇹','🇵🇼','🇵🇾','🇶🇦','🇷🇪','🇷🇴','🇷🇸','🇷🇺','🇷🇼','🇸🇦','🇸🇧','🇸🇨','🇸🇩','🇸🇪','🇸🇬','🇸🇭','🇸🇮','🇸🇯','🇸🇰','🇸🇱','🇸🇲','🇸🇳','🇸🇴','🇸🇷','🇸🇸','🇸🇹','🇸🇻','🇸🇽','🇸🇾','🇸🇿','🇹🇦','🇹🇨','🇹🇩','🇹🇫','🇹🇬','🇹🇭','🇹🇯','🇹🇰','🇹🇱','🇹🇲','🇹🇳','🇹🇴','🇹🇷','🇹🇹','🇹🇻','🇹🇼','🇹🇿','🇺🇦','🇺🇬','🇺🇲','🇺🇳','🇺🇸','🇺🇾','🇺🇿','🇻🇦','🇻🇨','🇻🇪','🇻🇬','🇻🇮','🇻🇳','🇻🇺','🇼🇫','🇼🇸','🇽🇰','🇾🇪','🇾🇹','🇿🇦','🇿🇲','🇿🇼']
};

const CATEGORIES = Object.keys(EMOJI_DATA);

export default function EmojiPicker({ onSelect, theme = 'light', mode = 'message' }: { onSelect: (emoji: string) => void; theme?: 'light' | 'dark'; mode?: 'message' | 'reaction' }) {
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [recentEmojis, setRecentEmojis] = useState<string[]>([]);
  const [selectedTone, setSelectedTone] = useState(0);
  const [selectedGender, setSelectedGender] = useState<'neutral' | 'male' | 'female'>('neutral');
  const [showTonePicker, setShowTonePicker] = useState(false);
  const [longPressEmoji, setLongPressEmoji] = useState('');
  const bgColor = theme === 'dark' ? '#111827' : '#fff';
  const borderColor = theme === 'dark' ? '#374151' : '#ddd';
  const emojiBgColor = theme === 'dark' ? '#2A313E' : '#F3F4F6';

  useEffect(() => {
    AsyncStorage.getItem('recentEmojis').then(data => {
      if (data) setRecentEmojis(JSON.parse(data));
    });
    AsyncStorage.getItem('selectedTone').then(data => {
      if (data) setSelectedTone(parseInt(data));
    });
    AsyncStorage.getItem('selectedGender').then(data => {
      if (data) setSelectedGender(data as 'neutral' | 'male' | 'female');
    });
  }, []);

  const handleSelect = async (emoji: string) => {
    const baseEmoji = getBaseEmoji(emoji);
    let finalEmoji = baseEmoji;
    
    if (EMOJIS_WITH_TONES.includes(baseEmoji)) {
      finalEmoji += SKIN_TONES[selectedTone];
    }
    if (EMOJIS_WITH_GENDER.includes(baseEmoji)) {
      finalEmoji += selectedGender === 'neutral' ? '' : (selectedGender === 'male' ? GENDER_VARIANTS.male : GENDER_VARIANTS.female);
    }
    if (!EMOJIS_WITH_TONES.includes(baseEmoji) && !EMOJIS_WITH_GENDER.includes(baseEmoji)) {
      finalEmoji = emoji;
    }
    
    const updated = [finalEmoji, ...recentEmojis.filter(e => e !== finalEmoji)].slice(0, 30);
    setRecentEmojis(updated);
    await AsyncStorage.setItem('recentEmojis', JSON.stringify(updated));
    onSelect(finalEmoji);
  };

  const handleLongPress = (emoji: string) => {
    const baseEmoji = getBaseEmoji(emoji);
    const hasTones = EMOJIS_WITH_TONES.includes(baseEmoji);
    const hasGender = EMOJIS_WITH_GENDER.includes(baseEmoji);
    
    if (hasTones || hasGender) {
      setLongPressEmoji(baseEmoji);
      setShowTonePicker(true);
    }
  };

  const selectVariant = async (variant: string) => {
    const baseEmoji = getBaseEmoji(variant);
    const hasTone = /\uD83C[\uDFFB-\uDFFF]/.test(variant);
    const hasGender = /[\u2640\u2642]/.test(variant);
    
    if (hasTone) {
      const toneIndex = SKIN_TONES.findIndex(t => variant.includes(t));
      if (toneIndex !== -1) {
        setSelectedTone(toneIndex);
        await AsyncStorage.setItem('selectedTone', toneIndex.toString());
      }
    }
    
    if (hasGender) {
      const gender = variant.includes(GENDER_VARIANTS.male) ? 'male' : variant.includes(GENDER_VARIANTS.female) ? 'female' : 'neutral';
      setSelectedGender(gender);
      await AsyncStorage.setItem('selectedGender', gender);
    }
    
    handleSelect(variant);
    setShowTonePicker(false);
    setLongPressEmoji('');
  };

  const getDisplayEmoji = (emoji: string) => {
    const baseEmoji = getBaseEmoji(emoji);
    const hasTones = EMOJIS_WITH_TONES.includes(baseEmoji);
    const hasGender = EMOJIS_WITH_GENDER.includes(baseEmoji);
    
    if (hasTones || hasGender) {
      let result = baseEmoji;
      if (hasTones) result += SKIN_TONES[selectedTone];
      if (hasGender) result += selectedGender === 'neutral' ? '' : (selectedGender === 'male' ? GENDER_VARIANTS.male : GENDER_VARIANTS.female);
      return emoji.includes('\uFE0F') && !result.includes('\uFE0F') ? result + '\uFE0F' : result;
    }
    return emoji;
  };

  const emojis = category === 'Recent' ? recentEmojis : EMOJI_DATA[category as keyof typeof EMOJI_DATA];

  const hasVariants = (emoji: string) => {
    const baseEmoji = getBaseEmoji(emoji);
    return EMOJIS_WITH_TONES.includes(baseEmoji) || EMOJIS_WITH_GENDER.includes(baseEmoji);
  };

  return (
    <View style={[styles.container, { backgroundColor: bgColor }]}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={[styles.categories, { borderBottomColor: borderColor }]}>
        {CATEGORIES.map(cat => (
          <TouchableOpacity key={cat} onPress={() => setCategory(cat)} style={[styles.categoryBtn, category === cat && styles.active]}>
            <Text style={styles.categoryIcon}>{CATEGORY_ICONS[cat]}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      <ScrollView style={styles.emojiGrid}>
        <View style={styles.emojiRow}>
          {emojis.map((emoji, i) => (
            <TouchableOpacity 
              key={i} 
              onPress={() => handleSelect(emoji)} 
              onLongPress={() => handleLongPress(emoji)}
              style={[styles.emojiBtn, { backgroundColor: emojiBgColor }]}
            >
              <Text style={styles.emoji}>{getDisplayEmoji(emoji)}</Text>
              {hasVariants(emoji) && (
                <View style={styles.variantIndicator}>
                  <Text style={styles.variantDot}>●</Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
      <Modal visible={showTonePicker} transparent onRequestClose={() => setShowTonePicker(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setShowTonePicker(false)}>
          <View style={[styles.toneModalContainer, { backgroundColor: bgColor, borderColor }]}>
            {['neutral', 'male', 'female'].map((gender, gIdx) => {
              const genderMod = gender === 'neutral' ? '' : (gender === 'male' ? GENDER_VARIANTS.male : GENDER_VARIANTS.female);
              const baseEmoji = getBaseEmoji(longPressEmoji);
              const hasGender = EMOJIS_WITH_GENDER.includes(baseEmoji);
              const hasTones = EMOJIS_WITH_TONES.includes(baseEmoji);
              
              if (!hasGender && gender !== 'neutral') return null;
              
              return (
                <ScrollView key={gIdx} horizontal showsHorizontalScrollIndicator={false} style={styles.toneRow}>
                  {SKIN_TONES.map((tone, tIdx) => {
                    const variant = baseEmoji + tone + genderMod;
                    if (!hasTones && tone !== '') return null;
                    return (
                      <TouchableOpacity key={tIdx} onPress={() => selectVariant(variant)} style={styles.toneBtn}>
                        <Text style={styles.toneEmoji}>{variant}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              );
            })}
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  categories: { maxHeight: 50, borderBottomWidth: 1 },
  categoryBtn: { paddingHorizontal: 12, paddingVertical: 12 },
  active: { borderBottomWidth: 2, borderColor: '#007AFF' },
  categoryIcon: { fontSize: 20 },
  categoryText: { fontSize: 12 },
  emojiGrid: { flex: 1, padding: 8 },
  emojiRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  emojiBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 8, position: 'relative' },
  emoji: { fontSize: 24 },
  variantIndicator: { position: 'absolute', bottom: 1, right: 1 },
  variantDot: { fontSize: 6, color: '#888' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  toneModalContainer: { padding: 8, borderRadius: 12, borderWidth: 1, maxWidth: '90%' },
  toneRow: { marginBottom: 4 },
  toneModal: { flexDirection: 'row', padding: 8, borderRadius: 12, borderWidth: 1, maxWidth: '90%' },
  toneBtn: { width: 50, height: 50, alignItems: 'center', justifyContent: 'center' },
  toneEmoji: { fontSize: 32 }
});
