import { readDeliveryConfig, readProducts, readOffers } from '../services/demoRepository.js'
import { applyDiscount, getOfferStatus } from './offerUtils.js'

export const cartLineKey = (item) => item.lineId || item.id
export function calculateCart(items = [], now = Date.now(), catalogProducts = null, realCheckout = false) {
  const productById = new Map((catalogProducts || readProducts()).map((product) => [String(product.id), product]))
  const offerById = new Map((realCheckout ? [] : readOffers()).map((offer) => [offer.id, offer]))
  const demoDelivery = readDeliveryConfig()
  const warnings = []
  const stockUsed = new Map()
  const rows = []
  for (const source of items) {
    const product = productById.get(source.id)
    if (!product) { warnings.push({ key: cartLineKey(source), message: `${source.name || 'An item'} is no longer in the current product catalog.` }); continue }
    const quantity = Math.floor(Number(source.quantity))
    if (!Number.isFinite(quantity) || quantity < 1) { warnings.push({ key: cartLineKey(source), message: `${product.name} has an invalid quantity and cannot be included in totals.` }); continue }
    const alreadyUsed = stockUsed.get(product.id) || 0
    const available = Math.max(0, Number(product.stock) - alreadyUsed)
    if (available < quantity) warnings.push({ key: cartLineKey(source), message: available ? `${product.name}: only ${available} unit(s) remain in current stock.` : `${product.name} is out of stock and is excluded from totals.` })
    const acceptedQuantity = Math.min(quantity, available)
    stockUsed.set(product.id, alreadyUsed + acceptedQuantity)
    if (acceptedQuantity) rows.push({ source, product, quantity: acceptedQuantity, lineKey: cartLineKey(source) })
  }

  const bundleGroups = new Map()
  for (const row of rows) if (!realCheckout && row.source.bundleTitle && row.source.offerId) {
    const group = bundleGroups.get(row.source.offerId) || []
    group.push(row)
    bundleGroups.set(row.source.offerId, group)
  }
  const validBundles = new Map()
  for (const [offerId, group] of bundleGroups) {
    const offer = offerById.get(offerId)
    const expected = offer?.type === 'Bundle Deal' ? offer.productIds : []
    const complete = offer && getOfferStatus(offer, now) === 'active' && expected.length > 0 &&
      expected.every((id) => group.some((row) => row.product.id === id && row.lineKey === `${id}::${offerId}`)) &&
      expected.map((id) => group.find((row) => row.product.id === id)?.quantity).every((value, _, values) => value === values[0])
    if (complete) validBundles.set(offerId, offer)
    else warnings.push({ key: offerId, message: offer && getOfferStatus(offer, now) === 'expired' ? `${offer.title} expired; its items are priced at current catalog prices.` : `${offer?.title || 'A bundle'} is incomplete; its items are priced at current catalog prices.` })
  }

  let subtotal = 0
  let itemTotal = 0
  let discounts = 0
  const lines = rows.map((row) => {
    const { source, product, quantity, lineKey } = row
    let unitPrice = product.price
    let validOffer = null
    if (source.bundleTitle && validBundles.has(source.offerId)) {
      validOffer = validBundles.get(source.offerId)
      const orderedIds = validOffer.productIds
      const prior = orderedIds.slice(0, orderedIds.indexOf(product.id))
      const totalBundle = applyDiscount(orderedIds.reduce((sum, id) => sum + (productById.get(id)?.price || 0), 0), validOffer)
      const priorAllocations = prior.reduce((sum, id) => sum + applyDiscount(productById.get(id).price, validOffer), 0)
      unitPrice = product.id === orderedIds.at(-1) ? totalBundle - priorAllocations : applyDiscount(product.price, validOffer)
    } else if (!realCheckout && source.offerId) {
      const candidate = offerById.get(source.offerId)
      if (candidate && candidate.type !== 'Bundle Deal' && candidate.productIds.includes(product.id) && getOfferStatus(candidate, now) === 'active') {
        validOffer = candidate
        unitPrice = applyDiscount(product.price, candidate)
      } else if (!source.bundleTitle) warnings.push({ key: lineKey, message: `${product.name}: its promotion is unavailable or expired; current catalog pricing is shown.` })
    }
    unitPrice = realCheckout ? product.price : Number.isFinite(unitPrice) ? Math.max(0, Math.round(unitPrice)) : Math.max(0, Number(product.price) || 0)
    const comparePrice = realCheckout ? product.price : validOffer || source.bundleTitle ? product.price : Math.max(product.price, Number(product.originalPrice) || 0)
    const lineSubtotal = comparePrice * quantity
    const lineTotal = unitPrice * quantity
    subtotal += lineSubtotal
    itemTotal += lineTotal
    discounts += Math.max(0, lineSubtotal - lineTotal)
    return { ...row, lineKey, unitPrice, comparePrice, lineSubtotal, lineTotal, remainingStock:Math.max(0,product.stock-(stockUsed.get(product.id)||0)), offer: validOffer, isPromotional: Boolean(validOffer), invalidBundle: Boolean(!realCheckout && source.bundleTitle && !validBundles.has(source.offerId)) }
  })
  const deliveryFee = realCheckout ? 0 : (itemTotal >= demoDelivery.freeThreshold || itemTotal === 0 ? 0 : demoDelivery.fee)
  return { lines, warnings, subtotal, discounts, itemTotal, deliveryFee, total: itemTotal + deliveryFee, deliveryRule: deliveryFee ? demoDelivery.label : demoDelivery.freeLabel }
}

export function getProduct(id) { return readProducts().find((product) => product.id === id) }


export function applyServerQuotes(calculation, quotes) {
  if (!quotes) return calculation
  const sum = field => quotes.reduce((total, quote) => total + Math.round(Number(quote[field]) * 100), 0) / 100
  return { ...calculation,
    lines: calculation.lines.map((line, index) => ({ ...line,
      comparePrice: Number(quotes[index].originalTotal) / line.quantity,
      unitPrice: Number(quotes[index].totalPrice) / line.quantity,
      lineTotal: Number(quotes[index].totalPrice),
    })),
    subtotal: sum('originalTotal'), discounts: sum('discount'),
    itemTotal: sum('totalPrice'), total: sum('totalPrice'),
  }
}
