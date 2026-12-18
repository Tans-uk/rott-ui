import { formatMoney } from '../../data/money';
import type { Message } from '../../data/seed';
import type { Texts } from '../../i18n/en';

export interface MessageTexts {
  from: string;
  title: string;
  body: string;
}

/** Who a message is from, its title and its text, in the current language. */
export function messageTexts(texts: Texts, message: Message): MessageTexts {
  const words = texts.seed.message;
  if (message.kind === 'order') {
    return {
      from: words.order.from,
      title: words.order.title,
      body: words.order.body(
        formatMoney(message.total ?? 0),
        texts.seed.slot[message.slot ?? 'tomorrowMorning'],
      ),
    };
  }

  return words[message.kind];
}

/** A message as one sentence: who, the title, the text, and "New" while it is unread. */
export function spokenMessage(
  texts: Texts,
  message: Message,
  unread: boolean,
): string {
  const { from, title, body } = messageTexts(texts, message);

  return [from, title, body, unread ? texts.inbox.isNew : null]
    .filter(Boolean)
    .join(', ');
}
