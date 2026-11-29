import type { ComponentType } from 'react'
import { useParams } from 'react-router'
import { TrustPageShell } from '../components/TrustPageShell'
import {
  ChannelsTopic,
  GradingTopic,
  HowWeCheckTopic,
  NotAffiliatedTopic,
  ReturnsTopic,
} from '../components/TrustTopics'
import { findTrustTopic, type TrustTopicId } from '../data/topics'

const bodies: Record<TrustTopicId, ComponentType> = {
  'how-we-check': HowWeCheckTopic,
  grading: GradingTopic,
  returns: ReturnsTopic,
  channels: ChannelsTopic,
  'not-affiliated': NotAffiliatedTopic,
}

/** One trust centre topic, chosen by the URL. */
export function TrustPage() {
  const { topic: topicId = '' } = useParams()
  const topic = findTrustTopic(topicId)
  if (!topic) throw new Response('Not found', { status: 404 })

  const Body = bodies[topic.id]
  return (
    <TrustPageShell topic={topic}>
      <Body />
    </TrustPageShell>
  )
}
