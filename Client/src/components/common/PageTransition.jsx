
import { motion } from 'framer-motion';

function PageTransition({ children, direction = 1 }) {
  return (
    <motion.div
      initial={{
        opacity: 0,
        x: direction * 120,
      }}
      animate={{
        opacity: 1,
        x: 0,
      }}
      exit={{
        opacity: 0,
        x: direction * 120,
      }}
      transition={{
        duration: 0.7,
        ease: [0.22, 1, 0.36, 1],
      }}
      style={{
        width: '100%',
        minHeight: '100vh',
      }}
    >
      {children}
    </motion.div>
  );
}

export default PageTransition;
