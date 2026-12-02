import React, { FC } from 'react';
import classNames from 'classnames';
import styles from '../../Modal.module.scss';
import { Box, BoxProps } from '../../../Box/Box';

export type ModalBodyProps = BoxProps;

export const ModalBody: FC<ModalBodyProps> = ({
  children,
  className,
  flex = 'auto',
  overflow = 'auto',
  height = '100',
  padding,
  margin,
  ...restProps
}) => {
  const useFocusGutter = padding === undefined || padding === '0';

  return (
    <Box
      flex={flex}
      overflow={overflow}
      height={height}
      padding={useFocusGutter ? 'xs' : padding}
      margin={margin}
      className={classNames(styles['modal-body'], className, {
        [styles['focus-gutter']]: useFocusGutter && margin === undefined,
      })}
      style={{ position: 'relative' }}
      {...restProps}
    >
      {children}
    </Box>
  );
};
