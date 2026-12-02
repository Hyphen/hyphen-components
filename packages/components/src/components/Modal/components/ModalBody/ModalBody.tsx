import React, { FC } from 'react';
import { Box, BoxProps } from '../../../Box/Box';

export type ModalBodyProps = BoxProps;

export const ModalBody: FC<ModalBodyProps> = ({
  children,
  flex = 'auto',
  overflow,
  style,
  ...props
}) => {
  const heightLimit =
    props.maxHeight ?? style?.maxHeight ?? props.height ?? style?.height;

  return (
    <Box
      flex={flex}
      overflow={overflow ?? (heightLimit != null ? 'auto' : 'visible')}
      style={{ position: 'relative', ...style }}
      {...props}
    >
      {children}
    </Box>
  );
};
