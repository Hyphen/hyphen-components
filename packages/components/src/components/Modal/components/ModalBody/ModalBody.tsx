import React, { FC } from 'react';
import classNames from 'classnames';
import { Box, BoxProps } from '../../../Box/Box';
import styles from '../../Modal.module.scss';

export type ModalBodyProps = BoxProps;

export const ModalBody: FC<ModalBodyProps> = ({
  children,
  flex = 'auto',
  overflow = 'auto',
  margin,
  padding,
  height,
  minHeight,
  maxHeight,
  className,
  style,
  ...props
}) => (
  <Box
    flex={flex}
    margin={margin}
    padding={padding}
    height={height}
    minHeight={minHeight}
    maxHeight={maxHeight}
  >
    <Box
      {...props}
      flex="auto"
      overflow={overflow}
      className={classNames(styles['modal-body'], className)}
      style={{ position: 'relative', ...style }}
    >
      {children}
    </Box>
  </Box>
);
