import React, { FC } from 'react';
import classNames from 'classnames';
import styles from '../../Modal.module.scss';
import { Box, BoxProps } from '../../../Box/Box';

export type ModalFooterProps = Omit<BoxProps, 'as' | 'radius'>;

export const ModalFooter: FC<ModalFooterProps> = ({
  children,
  className,
  background = 'modal',
  direction = 'row',
  alignItems = 'center',
  justifyContent = 'flex-end',
  gap = 'md',
  ...restProps
}) => (
  <Box
    className={classNames(styles['modal-footer'], className)}
    position="sticky"
    zIndex="sticky"
    background={background}
    direction={direction}
    alignItems={alignItems}
    justifyContent={justifyContent}
    gap={gap}
    {...restProps}
  >
    {children}
  </Box>
);
