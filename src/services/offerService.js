import { readOffers } from './demoRepository.js'
import { getOfferStatus } from '../utils/offerUtils.js'
export const getDemoOffers = () => readOffers()
export const getActiveDemoOffers = (now = Date.now()) => readOffers().filter((offer) => getOfferStatus(offer, now) === 'active')
export const getDemoOffer = (id) => readOffers().find((offer) => offer.id === id)
