import { motion, useReducedMotion } from 'motion/react'
export default function Reveal({ children, className, ...props }) {
  const reduceMotion = useReducedMotion()
  return <motion.div className={className} initial={reduceMotion ? false : { opacity: 0, y: 16 }} whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }} viewport={{ once: true, amount: .12 }} transition={{ duration: .42 }} {...props}>{children}</motion.div>
}
