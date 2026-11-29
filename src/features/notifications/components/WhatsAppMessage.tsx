import type { WhatsAppContent } from '../types'

/**
 * Preview of a WhatsApp Business template message as it lands in the chat:
 * image header, bold first line, body, footer, timestamp, then reply buttons.
 * The real message is sent through the WhatsApp Business API from the same content.
 */
export function WhatsAppMessage({ message }: { message: WhatsAppContent }) {
  return (
    <div className="w-full max-w-[300px] rounded-[18px] bg-[#e6ddd4] p-3">
      <p className="mx-auto mb-3 w-fit rounded-md bg-white/80 px-2 py-0.5 text-[10px] text-[#54656f]">
        {message.day}
      </p>
      <div className="overflow-hidden rounded-lg bg-white shadow-[0_1px_0.5px_rgb(0_0_0/0.13)]">
        <div className="p-1">
          <img
            src={message.image.src}
            alt={message.image.alt}
            className="aspect-[1.9] w-full rounded-md object-cover"
          />
        </div>
        <div className="px-2.5 pt-1.5 pb-2 text-[13px] leading-[18px] text-[#111b21]">
          <p className="font-semibold">{message.title}</p>
          <p className="mt-1">{message.body}</p>
          <p className="mt-1.5 flex items-end justify-between gap-3 text-[11px] text-[#667781]">
            <span>{message.footer}</span>
            <span className="shrink-0">{message.time}</span>
          </p>
        </div>
        {message.actions.map((action) => (
          <a
            key={action.label}
            href={action.href}
            className="block border-t border-[#e9edef] py-2.5 text-center text-[13px] text-[#027eb5] hover:bg-[#f5f6f6]"
          >
            {action.label}
          </a>
        ))}
      </div>
    </div>
  )
}
